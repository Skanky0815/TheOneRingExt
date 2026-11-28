// Package sheet enthält die Persistenz- und HTTP-Schicht für Charakterbögen.
package sheet

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/skanky0815/theonering-server/internal/model"
)

// ErrNotFound wird zurückgegeben, wenn kein Character mit der gesuchten ID existiert.
var ErrNotFound = errors.New("character nicht gefunden")

// ErrAlreadyExists wird beim Anlegen zurückgegeben, wenn die ID bereits vergeben ist.
var ErrAlreadyExists = errors.New("character existiert bereits")

// Repository kapselt den CRUD-Zugriff auf die players-Tabelle.
type Repository struct {
	pool *pgxpool.Pool
}

// NewRepository erstellt ein Repository auf Basis des Verbindungspools.
func NewRepository(pool *pgxpool.Pool) *Repository {
	return &Repository{pool: pool}
}

// Create legt einen neuen Character samt Bogen an.
func (r *Repository) Create(ctx context.Context, p model.Character, playerID string) (model.Character, error) {
	sheetJSON, err := json.Marshal(p.Sheet)
	if err != nil {
		return model.Character{}, fmt.Errorf("sheet konnte nicht serialisiert werden: %w", err)
	}

	const q = `INSERT INTO characters (id, player_id, room_id, name, sheet) VALUES ($1, $2, $3, $4, $5)`
	_, err = r.pool.Exec(ctx, q, p.ID, playerID, p.RoomId, p.Name, sheetJSON)
	if err != nil {
		if isUniqueViolation(err) {
			return model.Character{}, ErrAlreadyExists
		}
		return model.Character{}, err
	}
	return p, nil
}

// GetByID liest einen einzelnen Character. Liefert ErrNotFound, wenn er fehlt.
func (r *Repository) GetByID(ctx context.Context, playerID, id string) (model.Character, error) {
	const q = `SELECT id, name, sheet, player_id, room_id FROM characters WHERE id = $1 AND player_id = $2`
	return scanPlayer(r.pool.QueryRow(ctx, q, id, playerID))
}

// List liefert Character alphabetisch nach Name sortiert. Ist roomID gesetzt,
// werden nur Character dieses Raums geliefert; andernfalls alle Character.
func (r *Repository) List(ctx context.Context, roomID string, playerID string) ([]model.Character, error) {
	var (
		rows pgx.Rows
		err  error
	)
	if roomID == "" {
		const q = `SELECT id, name, sheet, player_id, room_id FROM characters WHERE player_id = $1 ORDER BY name`
		rows, err = r.pool.Query(ctx, q, playerID)
	} else {
		const q = `SELECT id, name, sheet, player_id, room_id FROM characters WHERE room_id = $1 AND player_id = $2 ORDER BY name`
		rows, err = r.pool.Query(ctx, q, roomID, playerID)
	}
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	players := make([]model.Character, 0)
	for rows.Next() {
		p, err := scanPlayer(rows)
		if err != nil {
			return nil, err
		}
		players = append(players, p)
	}
	return players, rows.Err()
}

// Update überschreibt Name und Bogen eines bestehenden Spielers.
// Liefert ErrNotFound, wenn kein Datensatz betroffen war.
func (r *Repository) Update(ctx context.Context, playerID string, p model.Character) (model.Character, error) {
	sheetJSON, err := json.Marshal(p.Sheet)
	if err != nil {
		return model.Character{}, fmt.Errorf("sheet konnte nicht serialisiert werden: %w", err)
	}

	const q = `UPDATE characters SET name = $3, sheet = $4, room_id = $5, updated_at = now() WHERE id = $1 AND player_id = $2`
	tag, err := r.pool.Exec(ctx, q, p.ID, playerID, p.Name, sheetJSON, p.RoomId)
	if err != nil {
		return model.Character{}, err
	}
	if tag.RowsAffected() == 0 {
		return model.Character{}, ErrNotFound
	}
	return p, nil
}

// Delete entfernt einen Character. Liefert ErrNotFound, wenn er nicht existierte.
func (r *Repository) Delete(ctx context.Context, playerID, id string) error {
	const q = `DELETE FROM characters WHERE id = $1 AND player_id = $2`
	tag, err := r.pool.Exec(ctx, q, id, playerID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// rowScanner abstrahiert pgx.Row und pgx.Rows für scanPlayer.
type rowScanner interface {
	Scan(dest ...any) error
}

// AssignRoom ordnet einen Raum einem Character zu. Der Raum wird von allen anderen Characters entfernt.
// Nur der anfragende Player kann Räume seinem eigenen Character zuweisen.
func (r *Repository) AssignRoom(ctx context.Context, playerID, characterID, roomID string) error {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	// Raum von jedem anderen Character des anfragenden Players entfernen
	_, err = tx.Exec(ctx,
		`UPDATE characters SET room_id = NULL, updated_at = now() WHERE room_id = $1 AND id != $2 AND player_id = $3`,
		roomID, characterID, playerID)
	if err != nil {
		return err
	}

	// Raum nur dem Character des anfragenden Players zuweisen
	tag, err := tx.Exec(ctx,
		`UPDATE characters SET room_id = $1, updated_at = now() WHERE id = $2 AND player_id = $3`,
		roomID, characterID, playerID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}

	return tx.Commit(ctx)
}

func scanPlayer(row rowScanner) (model.Character, error) {
	var (
		p         model.Character
		sheetJSON []byte
	)
	if err := row.Scan(&p.ID, &p.Name, &sheetJSON, &p.PlayerId, &p.RoomId); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return model.Character{}, ErrNotFound
		}
		return model.Character{}, err
	}
	if err := json.Unmarshal(sheetJSON, &p.Sheet); err != nil {
		return model.Character{}, fmt.Errorf("sheet konnte nicht deserialisiert werden: %w", err)
	}
	return p, nil
}

// isUniqueViolation erkennt den PostgreSQL-Fehlercode 23505 (unique_violation),
// ohne hart vom pgconn-Typ abhängig zu sein.
func isUniqueViolation(err error) bool {
	type sqlStater interface{ SQLState() string }
	var s sqlStater
	if errors.As(err, &s) {
		return s.SQLState() == "23505"
	}
	return false
}
