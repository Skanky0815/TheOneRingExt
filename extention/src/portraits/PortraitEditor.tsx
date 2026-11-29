import { useAutoDismiss } from "../hook/useAutoDismiss";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import PortraitOutlinedIcon from "@mui/icons-material/PortraitOutlined";
import { CreationCardGrid } from "../character-creation/components/CreationCardGrid";
import {
  Alert,
  Avatar,
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  Stack,
  Typography,
  Tooltip,
} from "@mui/material";
import { useEffect, useId, useRef, useState } from "react";
import FileUploadOutlined from "@mui/icons-material/FileUploadOutlined";
import PhotoLibraryOutlined from "@mui/icons-material/PhotoLibraryOutlined";
import CloudUploadOutlined from "@mui/icons-material/CloudUploadOutlined";
import LinkOutlined from "@mui/icons-material/LinkOutlined";
import { CreationChoiceCard } from "../character-creation/components/CreationChoiceCard";
import OBR from "@owlbear-rodeo/sdk";
import { useStandalone } from "../context/StandaloneContext";
import {
  findPortraitAsset,
  linkPortraitAsset,
  uploadPortraitAsset,
} from "./portraitAsset";
import { roundPortrait, type Portrait } from "./portrait";
import { PortraitLibrary } from "./PortraitLibrary";
import { loadLibraryPortrait, type LibraryPortrait } from "./library";

export function PortraitEditor({
  portrait,
  name,
  onChange,
  disabled = false,
  onBusyChange,
  compact = false,
  culture,
  calling,
  choices,
  selectedChoice,
}: {
  portrait?: Portrait | null;
  name: string;
  onChange: (
    portrait: Portrait | null,
    choice?: string | null,
  ) => void | Promise<void>;
  disabled?: boolean;
  compact?: boolean;
  onBusyChange?: (busy: boolean) => void;
  culture?: string;
  calling?: string;
  choices?: readonly LibraryPortrait[];
  selectedChoice?: string | null;
}) {
  const standalone = useStandalone();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  useAutoDismiss(message, setMessage);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [linked, setLinked] = useState<boolean | null>(null);
  const menuId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const pendingImage = useRef<AbortController | null>(null);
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
      pendingImage.current?.abort();
    };
  }, []);
  const change = async (
    file?: Blob | ((signal: AbortSignal) => Promise<Blob>),
    action?: "upload" | "link",
    choice: string | null = "upload",
  ) => {
    if (locked.current || disabled) return;
    closeMenu();
    locked.current = true;
    setBusy(true);
    onBusyChange?.(true);
    setError(null);
    setMessage(null);
    const controller = new AbortController();
    pendingImage.current = controller;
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
        const blob =
          typeof file === "function" ? await file(controller.signal) : file;
        const next = blob ? await roundPortrait(blob) : null;
        if (active.current) {
          await onChange(next, next ? choice : null);
          if (active.current) setLibraryOpen(false);
        }
        if (next && active.current && OBR.isReady && !standalone && !choices) {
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
      pendingImage.current = null;
      locked.current = false;
      if (active.current) {
        setBusy(false);
        onBusyChange?.(false);
      }
    }
  };
  return (
    <Stack spacing={1}>
      {choices && (
        <>
          <Typography variant="h3">Porträt</Typography>
          <Typography>
            Passend zu {culture || "deiner Kultur"} ·{" "}
            {calling || "deiner Berufung"}. Wähle ein Porträt oder lade ein
            eigenes Bild hoch (optional). Das Porträt kannst du anschließend
            auch als Token in Owlbear Rodeo verwenden.
          </Typography>
          {!choices.length && (
            <Alert severity="info">
              Für diese Kultur und Berufung gibt es noch kein vorgefertigtes
              Porträt. Du kannst ein eigenes Bild hochladen.
            </Alert>
          )}
          <CreationCardGrid>
            {choices.map((option) => (
              <CreationChoiceCard
                key={option.id}
                name={option.gender === "männlich" ? "Männlich" : "Weiblich"}
                description={`${option.culture} · ${option.calling}`}
                image={option.image}
                avatar
                selected={!!portrait && selectedChoice === option.id}
                disabled={disabled || busy}
                onOpen={() =>
                  void change(
                    (signal) => loadLibraryPortrait(option, signal),
                    undefined,
                    option.id,
                  )
                }
              />
            ))}
            <CreationChoiceCard
              name="Upload"
              description="Eigenes Bild hochladen"
              image={
                selectedChoice === "upload" ? portrait?.dataUrl : undefined
              }
              placeholder={
                <FileUploadOutlined
                  sx={{ fontSize: 40, color: "primary.main" }}
                />
              }
              avatar
              selected={!!portrait && selectedChoice === "upload"}
              disabled={disabled || busy}
              onOpen={() => inputRef.current?.click()}
            />
          </CreationCardGrid>
          {portrait &&
            !choices.some((option) => option.id === selectedChoice) &&
            selectedChoice !== "upload" && (
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <Avatar
                  src={portrait.dataUrl}
                  alt={`Porträt von ${name || "deinem Helden"}`}
                />
                <Typography>
                  Dein bisheriges Porträt bleibt erhalten. Die Vorschläge
                  entsprechen deiner aktuellen Auswahl.
                </Typography>
              </Stack>
            )}
          {portrait && (
            <Button
              startIcon={<DeleteOutlineIcon />}
              disabled={disabled || busy}
              onClick={() => void change()}
            >
              Porträt entfernen
            </Button>
          )}
        </>
      )}
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: "center", flexWrap: "wrap" }}
      >
        {!compact && !choices && (
          <Avatar
            src={portrait?.dataUrl}
            alt={`Porträt von ${name || "deinem Helden"}`}
            sx={{ width: 64, height: 64 }}
          >
            {name.at(0)}
          </Avatar>
        )}
        {!choices && (
          <Tooltip
            describeChild
            title={
              standalone
                ? "PNG, JPEG oder WebP bis 5 MB. Das Bild wird mittig und rund für den Token zugeschnitten."
                : "PNG, JPEG oder WebP bis 5 MB. Beim Porträt-Upload speicherst du das runde Bild im Owlbear-Bilddialog und verknüpfst es danach über „Tokenbild auswählen“. Die Heldenauswahl nutzt anschließend das verknüpfte Bild ohne weitere Dialoge. Porträtänderungen werden beim nächsten Auswählen auf den Token übernommen."
            }
          >
            <span>
              <Button
                startIcon={<PortraitOutlinedIcon />}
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
            </span>
          </Tooltip>
        )}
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
                key="library"
                disabled={disabled || busy}
                onClick={() => {
                  closeMenu();
                  setError(null);
                  setLibraryOpen(true);
                }}
              >
                <ListItemIcon>
                  <PhotoLibraryOutlined fontSize="small" />
                </ListItemIcon>
                Porträt auswählen
              </MenuItem>,
              <MenuItem
                key="file"
                disabled={disabled || busy}
                onClick={() => {
                  closeMenu();
                  inputRef.current?.click();
                }}
              >
                <ListItemIcon>
                  <FileUploadOutlined fontSize="small" />
                </ListItemIcon>
                {portrait ? "Ersetzen" : "Hochladen"}
              </MenuItem>,
              portrait && OBR.isReady && !standalone && !linked && (
                <MenuItem
                  key="upload"
                  disabled={disabled || busy}
                  onClick={() => void change(undefined, "upload")}
                >
                  <ListItemIcon>
                    <CloudUploadOutlined fontSize="small" />
                  </ListItemIcon>
                  In Owlbear speichern
                </MenuItem>
              ),
              portrait && OBR.isReady && !standalone && !linked && (
                <MenuItem
                  key="link"
                  disabled={disabled || busy}
                  onClick={() => void change(undefined, "link")}
                >
                  <ListItemIcon>
                    <LinkOutlined fontSize="small" />
                  </ListItemIcon>
                  Tokenbild auswählen
                </MenuItem>
              ),
              portrait && (
                <MenuItem
                  key="delete"
                  disabled={disabled || busy}
                  onClick={() => void change()}
                >
                  <ListItemIcon>
                    <DeleteOutlineIcon fontSize="small" />
                  </ListItemIcon>
                  Löschen
                </MenuItem>
              ),
            ]
          )}
        </Menu>
      </Stack>
      {choices && (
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
      {libraryOpen && (
        <PortraitLibrary
          culture={culture}
          calling={calling}
          busy={busy}
          error={error}
          onClose={() => setLibraryOpen(false)}
          onApply={(portrait) =>
            void change(
              (signal) => loadLibraryPortrait(portrait, signal),
              undefined,
              portrait.id,
            )
          }
        />
      )}
    </Stack>
  );
}
