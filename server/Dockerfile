# --- Build-Stufe ---
FROM golang:1.24-alpine AS build
WORKDIR /src

# Abhängigkeiten zuerst cachen
COPY go.mod go.sum ./
RUN go mod download

# Quellcode kopieren und statisches Binary bauen
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/server .

# --- Laufzeit-Stufe ---
FROM alpine:3.20
RUN apk add --no-cache ca-certificates wget
WORKDIR /app
COPY --from=build /out/server /app/server

ENV PORT=8080
EXPOSE 8080
ENTRYPOINT ["/app/server"]
