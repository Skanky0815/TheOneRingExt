package middleware

import (
	"context"
	"net/http"
)

type contextKey string

const PlayerIDKey contextKey = "playerID"

func PlayerID(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		playerID := r.Header.Get("tor-player-id")
		ctx := context.WithValue(r.Context(), PlayerIDKey, playerID)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}
