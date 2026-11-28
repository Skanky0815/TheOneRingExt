-- Charakterbögen. Der verschachtelte Bogen wird als jsonb-Dokument abgelegt
-- (entspricht der Form, in der das Frontend ihn als Owlbear-Metadaten hält).
CREATE TABLE IF NOT EXISTS characters (
    id         TEXT PRIMARY KEY,
    player_id  TEXT UNIQUE,
    room_id    TEXT        NOT NULL DEFAULT '',
    name       TEXT        NOT NULL,
    sheet      JSONB       NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Charaktere werden über den GET-Endpunkt nach Raum-ID gefiltert.
CREATE INDEX IF NOT EXISTS idx_characters_room_id ON characters (room_id);
