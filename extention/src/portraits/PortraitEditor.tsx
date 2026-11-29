import { Alert, Avatar, Button, Stack, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import { linkPortraitAsset, uploadPortraitAsset } from "./portraitAsset";
import { roundPortrait, type Portrait } from "./portrait";

export function PortraitEditor({
  portrait,
  name,
  onChange,
  disabled = false,
  onBusyChange,
  compact = false,
}: {
  portrait?: Portrait | null;
  name: string;
  onChange: (portrait: Portrait | null) => void | Promise<void>;
  disabled?: boolean;
  compact?: boolean;
  onBusyChange?: (busy: boolean) => void;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const active = useRef(true),
    locked = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  const change = async (file?: File, action?: "upload" | "link") => {
    if (locked.current || disabled) return;
    locked.current = true;
    setBusy(true);
    onBusyChange?.(true);
    setError(null);
    setMessage(null);
    try {
      if (action && portrait) {
        if (action === "link") {
          await linkPortraitAsset(portrait);
          if (active.current)
            setMessage(
              "Tokenbild verknüpft. Wähle den Helden aus, um es aufs Spielfeld zu übernehmen.",
            );
        } else {
          await uploadPortraitAsset(portrait);
          if (active.current)
            setMessage(
              "Owlbear-Upload geöffnet. Speichere das Bild im gewünschten Ordner und klicke danach auf „Tokenbild auswählen“.",
            );
        }
      } else {
        const next = file ? await roundPortrait(file) : null;
        if (active.current) await onChange(next);
        if (next && active.current && OBR.isReady) {
          await uploadPortraitAsset(next);
          if (active.current)
            setMessage(
              "Porträt lokal gespeichert, Owlbear-Upload geöffnet. Speichere das Bild im gewünschten Ordner und klicke danach auf „Tokenbild auswählen“.",
            );
        }
      }
    } catch (cause) {
      if (active.current)
        setError(
          cause instanceof Error
            ? cause.message
            : "Porträt konnte nicht gespeichert werden.",
        );
    } finally {
      locked.current = false;
      if (active.current) {
        setBusy(false);
        onBusyChange?.(false);
      }
    }
  };
  return (
    <Stack spacing={1}>
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: "center", flexWrap: "wrap" }}
      >
        {!compact && (
          <Avatar
            src={portrait?.dataUrl}
            alt={`Porträt von ${name || "deinem Helden"}`}
            sx={{ width: 64, height: 64 }}
          >
            {name.at(0)}
          </Avatar>
        )}
        <Button component="label" size="small" disabled={disabled || busy}>
          {portrait ? "Porträt ersetzen" : "Porträt hochladen"}
          <input
            aria-label={`Porträt für ${name || "deinen Helden"} hochladen`}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hidden
            disabled={disabled || busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void change(file);
            }}
          />
        </Button>
        {portrait && OBR.isReady && (
          <>
            <Button
              size="small"
              disabled={disabled || busy}
              onClick={() => void change(undefined, "upload")}
            >
              In Owlbear speichern
            </Button>
            <Button
              size="small"
              disabled={disabled || busy}
              onClick={() => void change(undefined, "link")}
            >
              Tokenbild auswählen
            </Button>
          </>
        )}
        {portrait && (
          <Button
            size="small"
            disabled={disabled || busy}
            onClick={() => void change()}
          >
            Entfernen
          </Button>
        )}
      </Stack>
      {!compact && (
        <Typography variant="body2">
          PNG, JPEG oder WebP bis 5 MB. Mittiger, runder Ausschnitt für den
          Token.
        </Typography>
      )}
      {busy && (
        <Typography role="status">Porträt wird gespeichert …</Typography>
      )}
      {message && <Alert severity="info">{message}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}
    </Stack>
  );
}
