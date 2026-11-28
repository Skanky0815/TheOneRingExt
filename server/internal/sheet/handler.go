package sheet

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"

	"github.com/skanky0815/theonering-server/internal/middleware"
	"github.com/skanky0815/theonering-server/internal/model"
)

// store beschreibt die vom Handler benötigten Repository-Operationen.
type store interface {
	Create(ctx context.Context, p model.Character, playerID string) (model.Character, error)
	GetByID(ctx context.Context, playerID, id string) (model.Character, error)
	List(ctx context.Context, roomID string, playerID string) ([]model.Character, error)
	Update(ctx context.Context, playerID string, p model.Character) (model.Character, error)
	Delete(ctx context.Context, playerID, id string) error
	AssignRoom(ctx context.Context, playerID, characterID, roomID string) error
}

// Handler ist die HTTP-Schicht für die charakter-/Bogen-CRUD-Endpunkte.
type Handler struct {
	repo store
}

// NewHandler erstellt einen Handler über dem Repository.
func NewHandler(repo store) *Handler {
	return &Handler{repo: repo}
}

// Register hängt alle Routen in den übergebenen Mux ein (Go 1.22+ Muster).
func (h *Handler) Register(mux *http.ServeMux) {
	mux.HandleFunc("POST /api/characters", h.create)
	mux.HandleFunc("GET /api/characters", h.list)
	mux.HandleFunc("GET /api/characters/{id}", h.get)
	mux.HandleFunc("PUT /api/characters/{id}", h.update)
	mux.HandleFunc("DELETE /api/characters/{id}", h.delete)
	mux.HandleFunc("PATCH /api/characters/{id}/room", h.assignRoom)
}

func (h *Handler) create(w http.ResponseWriter, r *http.Request) {

	var p model.Character
	if !decode(w, r, &p) {
		return
	}
	if p.ID == "" {
		writeError(w, http.StatusBadRequest, "feld 'id' ist erforderlich")
		return
	}
	// weapons immer als leere Collection statt null anlegen.
	if p.Sheet.Weapons == nil {
		p.Sheet.Weapons = []model.Weapon{}
	}

	playerID, _ := r.Context().Value(middleware.PlayerIDKey).(string)
	created, err := h.repo.Create(r.Context(), p, playerID)
	switch {
	case errors.Is(err, ErrAlreadyExists):
		writeError(w, http.StatusConflict, "ein charakter mit dieser id existiert bereits")
	case err != nil:
		writeError(w, http.StatusInternalServerError, "charakter konnte nicht angelegt werden")
	default:
		writeJSON(w, http.StatusCreated, created)
	}
}

func (h *Handler) list(w http.ResponseWriter, r *http.Request) {
	// roomId ist optional: ist sie gesetzt, wird nach Raum gefiltert,
	// andernfalls werden alle Character zurückgegeben.
	playerID, _ := r.Context().Value(middleware.PlayerIDKey).(string)
	roomID := r.URL.Query().Get("roomId")
	players, err := h.repo.List(r.Context(), roomID, playerID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "charakter konnten nicht geladen werden")
		return
	}
	writeJSON(w, http.StatusOK, players)
}

func (h *Handler) get(w http.ResponseWriter, r *http.Request) {
	playerID, _ := r.Context().Value(middleware.PlayerIDKey).(string)
	id := r.PathValue("id")
	p, err := h.repo.GetByID(r.Context(), playerID, id)
	switch {
	case errors.Is(err, ErrNotFound):
		writeError(w, http.StatusNotFound, "charakter nicht gefunden")
	case err != nil:
		writeError(w, http.StatusInternalServerError, "charakter konnte nicht geladen werden")
	default:
		writeJSON(w, http.StatusOK, p)
	}
}

func (h *Handler) update(w http.ResponseWriter, r *http.Request) {
	var p model.Character
	if !decode(w, r, &p) {
		return
	}
	// Die ID aus dem Pfad ist maßgeblich; ein abweichendes Body-Feld wird überschrieben.
	p.ID = r.PathValue("id")

	playerID, _ := r.Context().Value(middleware.PlayerIDKey).(string)
	updated, err := h.repo.Update(r.Context(), playerID, p)
	switch {
	case errors.Is(err, ErrNotFound):
		writeError(w, http.StatusNotFound, "charakter nicht gefunden")
	case err != nil:
		writeError(w, http.StatusInternalServerError, "charakter konnte nicht aktualisiert werden")
	default:
		writeJSON(w, http.StatusOK, updated)
	}
}

func (h *Handler) delete(w http.ResponseWriter, r *http.Request) {
	playerID, _ := r.Context().Value(middleware.PlayerIDKey).(string)
	id := r.PathValue("id")
	err := h.repo.Delete(r.Context(), playerID, id)
	switch {
	case errors.Is(err, ErrNotFound):
		writeError(w, http.StatusNotFound, "charakter nicht gefunden")
	case err != nil:
		writeError(w, http.StatusInternalServerError, "charakter konnte nicht gelöscht werden")
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}

func (h *Handler) assignRoom(w http.ResponseWriter, r *http.Request) {
	var req struct {
		RoomId string `json:"roomId"`
	}
	if !decode(w, r, &req) {
		return
	}
	if req.RoomId == "" {
		writeError(w, http.StatusBadRequest, "feld 'roomId' ist erforderlich und darf nicht leer sein")
		return
	}

	playerID, _ := r.Context().Value(middleware.PlayerIDKey).(string)
	id := r.PathValue("id")
	err := h.repo.AssignRoom(r.Context(), playerID, id, req.RoomId)
	switch {
	case errors.Is(err, ErrNotFound):
		writeError(w, http.StatusNotFound, "charakter nicht gefunden")
	case err != nil:
		writeError(w, http.StatusInternalServerError, "raum konnte nicht zugewiesen werden")
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}

// decode liest den JSON-Body in dst. Bei Fehler wird bereits geantwortet
// und false zurückgegeben. Unbekannte Felder (z. B. ein vom Frontend
// mitgeschicktes "image") werden bewusst ignoriert.
func decode(w http.ResponseWriter, r *http.Request, dst any) bool {
	dec := json.NewDecoder(r.Body)
	if err := dec.Decode(dst); err != nil {
		writeError(w, http.StatusBadRequest, "ungültiger json-body: "+err.Error())
		return false
	}
	return true
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}
