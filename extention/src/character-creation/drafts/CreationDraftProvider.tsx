import {
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Typography,
} from "@mui/material";
import usePlayerScope from "../../hook/usePlayerScope";
import { useStandalone } from "../../context/StandaloneContext";
import { useUnsavedChanges } from "../../hook/useUnsavedChanges";
import { DraftContext } from "./context";
import {
  createDraftSession,
  draftKey,
  parseDraft,
  type DraftSession,
} from "./storage";

export function CreationDraftProvider({ children }: { children: ReactNode }) {
  const { playerId, roomId } = usePlayerScope();
  const standalone = useStandalone();
  const key = draftKey(standalone ? "editor" : "owlbear", playerId, roomId);
  return (
    <ScopedDraft key={key} storageKey={key}>
      {children}
    </ScopedDraft>
  );
}
function ScopedDraft({
  children,
  storageKey,
}: {
  children: ReactNode;
  storageKey: string;
}) {
  const [loaded] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return { draft: raw ? parseDraft(raw) : null, raw, error: null };
    } catch (cause) {
      return {
        draft: null,
        raw: undefined,
        error:
          cause instanceof Error
            ? cause.message
            : "Entwurf konnte nicht geladen werden.",
      };
    }
  });
  const [session, setSession] = useState<DraftSession | null>(() => {
    try {
      return loaded.draft || loaded.error
        ? null
        : createDraftSession(localStorage, storageKey, null);
    } catch {
      return null;
    }
  });
  const [error, setError] = useState(loaded.error);
  const [withoutDraft, setWithoutDraft] = useState(false);
  function start(resume: boolean) {
    try {
      if (
        loaded.raw !== undefined &&
        localStorage.getItem(storageKey) !== loaded.raw
      ) {
        setError(
          "Der Entwurf wurde in einem anderen Fenster geändert. Bitte diese Seite neu laden.",
        );
        return;
      }
      if (!resume) localStorage.removeItem(storageKey);
      setSession(
        createDraftSession(
          localStorage,
          storageKey,
          resume ? loaded.draft : null,
        ),
      );
    } catch {
      setError(
        "Der lokale Speicher ist nicht verfügbar. Bitte den Browser-Speicher freigeben und erneut versuchen.",
      );
    }
  }
  if (withoutDraft) return children;
  if (!session)
    return (
      <Dialog open fullWidth maxWidth="sm">
        <DialogTitle>Charakterentwurf</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Typography>
              {loaded.draft
                ? "Ein lokaler Entwurf ist vorhanden. Möchtest du die Charaktererstellung fortsetzen?"
                : "Der lokale Entwurf konnte nicht geöffnet werden. Du kannst einen neuen Entwurf beginnen."}
            </Typography>
            {error && <Alert severity="warning">{error}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          {error && (
            <Button onClick={() => setWithoutDraft(true)}>
              Ohne Entwurfsicherung fortfahren
            </Button>
          )}
          <Button onClick={() => start(false)}>Neu anfangen</Button>
          <Button disabled={!loaded.draft} onClick={() => start(true)}>
            Fortsetzen
          </Button>
        </DialogActions>
      </Dialog>
    );
  return (
    <DraftContext.Provider value={session}>{children}</DraftContext.Provider>
  );
}
export function DraftStatus() {
  const session = useContext(DraftContext);
  const error = useSyncExternalStore(
    session?.subscribe ?? (() => () => {}),
    session?.status ?? (() => null),
  );
  useUnsavedChanges(Boolean(error));
  if (!session) return null;
  return error ? (
    <Alert
      severity="warning"
      sx={{ flexShrink: 0 }}
      action={
        <Button color="inherit" onClick={() => session.retry()}>
          Erneut versuchen
        </Button>
      }
    >
      Entwurf nicht gespeichert: {error}
    </Alert>
  ) : (
    <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
      Entwurf wird automatisch in diesem Browser gespeichert.
    </Typography>
  );
}
