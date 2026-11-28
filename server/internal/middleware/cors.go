// Package middleware enthält HTTP-Middleware für den Server.
package middleware

import "net/http"

// CORS umschließt einen Handler und setzt die nötigen CORS-Header für die
// erlaubten Origins. Anfragen mit der Methode OPTIONS (Preflight) werden direkt
// mit 204 beantwortet, ohne an den nächsten Handler durchgereicht zu werden.
//
// Nur Origins aus allowedOrigins erhalten einen Access-Control-Allow-Origin-Header;
// andere Origins werden vom Browser blockiert.
func CORS(allowedOrigins []string, next http.Handler) http.Handler {
	allowed := make(map[string]bool, len(allowedOrigins))
	for _, o := range allowedOrigins {
		allowed[o] = true
	}

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")

		// Vary: Origin signalisiert Caches, dass die Antwort vom Origin abhängt.
		w.Header().Add("Vary", "Origin")

		if origin != "" && allowed[origin] {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization, tor-player-id")
			w.Header().Set("Access-Control-Max-Age", "86400")
		}

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}
