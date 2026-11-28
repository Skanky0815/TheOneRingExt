// Command server stellt die CRUD-API für Charakterbögen bereit.
//
// Der Server läuft sowohl lokal (Docker Compose) als auch als Azure Functions
// Custom Handler: Azure setzt FUNCTIONS_CUSTOMHANDLER_PORT, lokal wird PORT
// verwendet. Die HTTP-Handler sind in beiden Fällen identisch.
package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/skanky0815/theonering-server/internal/db"
	"github.com/skanky0815/theonering-server/internal/middleware"
	"github.com/skanky0815/theonering-server/internal/sheet"
)

func main() {
	if err := run(); err != nil {
		log.Fatalf("fatal: %v", err)
	}
}

func run() error {
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	pool, err := db.New(ctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		return err
	}
	defer pool.Close()

	repo := sheet.NewRepository(pool)
	handler := sheet.NewHandler(repo)

	mux := http.NewServeMux()
	handler.Register(mux)
	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		if err := pool.Ping(r.Context()); err != nil {
			http.Error(w, `{"status":"unavailable"}`, http.StatusServiceUnavailable)
			return
		}
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		_, _ = w.Write([]byte(`{"status":"ok"}`))
	})

	srv := &http.Server{
		Addr:              ":" + port(),
		Handler:           middleware.CORS(allowedOrigins(), middleware.PlayerID(mux)),
		ReadHeaderTimeout: 10 * time.Second,
	}

	// Server in eigener Goroutine starten, damit wir auf Signale reagieren können.
	errCh := make(chan error, 1)
	go func() {
		log.Printf("server lauscht auf %s", srv.Addr)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			errCh <- err
		}
	}()

	select {
	case err := <-errCh:
		return err
	case <-ctx.Done():
		log.Println("shutdown-signal empfangen, server wird beendet")
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		return srv.Shutdown(shutdownCtx)
	}
}

// allowedOrigins liefert die für CORS erlaubten Origins. Sie kommen aus
// CORS_ALLOWED_ORIGINS (kommagetrennt) und fallen sonst auf das Owlbear-Rodeo-
// Origin zurück.
func allowedOrigins() []string {
	if v := os.Getenv("CORS_ALLOWED_ORIGINS"); v != "" {
		parts := strings.Split(v, ",")
		origins := make([]string, 0, len(parts))
		for _, p := range parts {
			if trimmed := strings.TrimSpace(p); trimmed != "" {
				origins = append(origins, trimmed)
			}
		}
		if len(origins) > 0 {
			return origins
		}
	}
	return []string{"https://www.owlbear.rodeo"}
}

// port liefert den Port: Azure setzt FUNCTIONS_CUSTOMHANDLER_PORT, lokal PORT,
// ansonsten 8080 als Fallback.
func port() string {
	if p := os.Getenv("FUNCTIONS_CUSTOMHANDLER_PORT"); p != "" {
		return p
	}
	if p := os.Getenv("PORT"); p != "" {
		return p
	}
	return "8080"
}
