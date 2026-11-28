// Package db kapselt den PostgreSQL-Verbindungspool und das Ausführen der
// eingebetteten SQL-Migrationen.
package db

import (
	"context"
	"embed"
	"fmt"
	"io/fs"
	"sort"

	"github.com/jackc/pgx/v5/pgxpool"
)

//go:embed migrations/*.sql
var migrationsFS embed.FS

// New baut einen Verbindungspool aus dem übergebenen Connection-String auf,
// prüft die Erreichbarkeit und führt anschließend alle Migrationen aus.
func New(ctx context.Context, databaseURL string) (*pgxpool.Pool, error) {
	if databaseURL == "" {
		return nil, fmt.Errorf("DATABASE_URL ist nicht gesetzt")
	}

	pool, err := pgxpool.New(ctx, databaseURL)
	if err != nil {
		return nil, fmt.Errorf("verbindungspool konnte nicht erstellt werden: %w", err)
	}

	if err := pool.Ping(ctx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("datenbank nicht erreichbar: %w", err)
	}

	if err := migrate(ctx, pool); err != nil {
		pool.Close()
		return nil, fmt.Errorf("migration fehlgeschlagen: %w", err)
	}

	return pool, nil
}

// migrate führt alle .sql-Dateien aus dem eingebetteten migrations-Verzeichnis
// in alphabetischer Reihenfolge aus. Die Migrationen sind idempotent
// (CREATE TABLE IF NOT EXISTS), daher genügt diese einfache Strategie.
func migrate(ctx context.Context, pool *pgxpool.Pool) error {
	entries, err := fs.ReadDir(migrationsFS, "migrations")
	if err != nil {
		return err
	}

	names := make([]string, 0, len(entries))
	for _, e := range entries {
		if !e.IsDir() {
			names = append(names, e.Name())
		}
	}
	sort.Strings(names)

	for _, name := range names {
		sqlBytes, err := migrationsFS.ReadFile("migrations/" + name)
		if err != nil {
			return err
		}
		if _, err := pool.Exec(ctx, string(sqlBytes)); err != nil {
			return fmt.Errorf("%s: %w", name, err)
		}
	}

	return nil
}
