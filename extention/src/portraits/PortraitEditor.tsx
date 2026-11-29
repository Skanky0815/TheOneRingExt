import {
  Alert,
  Avatar,
  Button,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useId, useRef, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import { useStandalone } from "../context/StandaloneContext";
import {
  findPortraitAsset,
  linkPortraitAsset,
  uploadPortraitAsset,
} from "./portraitAsset";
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
  const standalone = useStandalone();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [linked, setLinked] = useState<boolean | null>(null);
  const menuId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRequest = useRef(0);
  const closeMenu = () => {
    menuRequest.current++;
    setAnchor(null);
  };
  const openMenu = async (button: HTMLElement) => {
    setAnchor(button);
    setLinked(null);
    const request = ++menuRequest.current;
    try {
      const ready =
        standalone ||
        !portrait ||
        !OBR.isReady ||
        !!(await findPortraitAsset(portrait));
      if (active.current && request === menuRequest.current) setLinked(ready);
    } catch (cause) {
      if (active.current && request === menuRequest.current) {
        setLinked(false);
        setError(
          cause instanceof Error
            ? cause.message
            : "Bildverknüpfung konnte nicht geprüft werden.",
        );
      }
    }
  };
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
    closeMenu();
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
        if (next && active.current && OBR.isReady && !standalone) {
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
        <Button
          variant="contained"
          size="small"
          aria-label={`Porträtaktionen für ${name || "deinen Helden"} öffnen`}
          aria-haspopup="menu"
          aria-expanded={!!anchor}
          aria-controls={anchor ? menuId : undefined}
          disabled={disabled || busy}
          onClick={(event) => void openMenu(event.currentTarget)}
        >
          Porträt
        </Button>
        <input
          ref={inputRef}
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
        <Menu id={menuId} anchorEl={anchor} open={!!anchor} onClose={closeMenu}>
          {linked === null ? (
            <MenuItem disabled>Bildverknüpfung prüfen …</MenuItem>
          ) : (
            [
              <MenuItem
                key="file"
                disabled={disabled || busy}
                onClick={() => {
                  closeMenu();
                  inputRef.current?.click();
                }}
              >
                {portrait ? "Ersetzen" : "Hochladen"}
              </MenuItem>,
              portrait && OBR.isReady && !standalone && !linked && (
                <MenuItem
                  key="upload"
                  disabled={disabled || busy}
                  onClick={() => void change(undefined, "upload")}
                >
                  In Owlbear speichern
                </MenuItem>
              ),
              portrait && OBR.isReady && !standalone && !linked && (
                <MenuItem
                  key="link"
                  disabled={disabled || busy}
                  onClick={() => void change(undefined, "link")}
                >
                  Tokenbild auswählen
                </MenuItem>
              ),
              portrait && (
                <MenuItem
                  key="delete"
                  disabled={disabled || busy}
                  onClick={() => void change()}
                >
                  Löschen
                </MenuItem>
              ),
            ]
          )}
        </Menu>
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
