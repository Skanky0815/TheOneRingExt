import { CreationDraftProvider } from "../character-creation/drafts/CreationDraftProvider";
import {
  confirmDiscardChanges,
  useUnsavedChanges,
} from "../hook/useUnsavedChanges";
import { CharacterLoading } from "../component/CharacterLoading";
import { useAutoDismiss } from "../hook/useAutoDismiss";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import CloseIcon from "@mui/icons-material/Close";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import PersonAdd from "@mui/icons-material/PersonAdd";
import FileUploadOutlined from "@mui/icons-material/FileUploadOutlined";
import FileDownloadOutlined from "@mui/icons-material/FileDownloadOutlined";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import OwlbearContext from "../context/OwlbearContext";
import { StandaloneContext } from "../context/StandaloneContext";
import { CreateContextProvider } from "../character-creation/context/CreateContext";
import CharacterCreation from "../character-creation/CharacterCreation";
import CharacterSheetContext, {
  type Character,
} from "../character-sheet/context/CharacterSheetContext";
import Sheet from "../character-sheet/Sheet";
import { PortraitEditor } from "../portraits/PortraitEditor";
import { useCharacterChanges } from "../storage/changes";
import {
  createEditorRepository,
  EDITOR_PLAYER,
  type EditorRepository,
} from "./repository";
import { LegalPages } from "./LegalPages";

const repository = createEditorRepository();
const scope = { playerId: EDITOR_PLAYER, roomId: "standalone-no-room" };
const key = ["characters", EDITOR_PLAYER] as const;
function download(json: string) {
  const url = URL.createObjectURL(
    new Blob([json], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "the-one-ring-charaktere.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function EditorApp({
  store = repository,
  initialRoute,
  drafts = false,
}: {
  store?: EditorRepository;
  initialRoute?: string;
  drafts?: boolean;
}) {
  return (
    <StandaloneContext.Provider value={true}>
      <OwlbearContext.Provider value={scope}>
        <EditorBody store={store} initialRoute={initialRoute} drafts={drafts} />
      </OwlbearContext.Provider>
    </StandaloneContext.Provider>
  );
}

function EditorBody({
  store,
  initialRoute,
  drafts,
}: {
  store: EditorRepository;
  initialRoute?: string;
  drafts: boolean;
}) {
  const [route, setRoute] = useState(
    () => initialRoute ?? window.location.hash.slice(1),
  );
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!["impressum", "datenschutz", "hinweise"].includes(route)) return;
    main.current?.focus({ preventScroll: true });
    main.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [route]);
  useEffect(() => {
    if (initialRoute !== undefined) return;
    const change = () => {
      const next = window.location.hash.slice(1);
      if (next === route) return;
      if (confirmDiscardChanges()) setRoute(next);
      else
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}${route ? `#${route}` : ""}`,
        );
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, [initialRoute, route]);
  const navigate = (next: string, confirmed = false) => {
    if (next !== route && !confirmed && !confirmDiscardChanges()) return;
    setRoute(next);
    if (initialRoute === undefined && next !== route)
      window.history.pushState(
        null,
        "",
        `${window.location.pathname}${window.location.search}${next ? `#${next}` : ""}`,
      );
  };
  const client = useQueryClient();
  useCharacterChanges();
  const refresh = () => client.invalidateQueries({ queryKey: key });
  const heroes = useQuery({ queryKey: key, queryFn: store.list, retry: false });
  const [message, setMessage] = useState<string | null>(null);
  useAutoDismiss(message, setMessage);
  const [remove, setRemove] = useState<Character | null>(null);
  const mutation = useMutation({
    mutationFn: async (action: () => Promise<unknown>) => {
      setMessage(null);
      return action();
    },
    onSuccess: async () => {
      await refresh();
    },
  });
  const error = mutation.error;
  let selectedId: string | null = null;
  try {
    if (route.startsWith("hero/"))
      selectedId = decodeURIComponent(route.slice(5));
  } catch {
    /* Unknown link is handled below. */
  }
  const hero = heroes.data?.find((candidate) => candidate.id === selectedId);
  const exportJSON = (id?: string) =>
    mutation.mutate(async () => {
      download(await store.exportJSON(id));
      setMessage("JSON-Sicherung zum Download bereitgestellt.");
    });
  const legal =
    route === "impressum" || route === "datenschutz" || route === "hinweise";

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={3}>
        <Box component="header">
          <Typography variant="h1" sx={{ overflowWrap: "anywhere" }}>
            Der Eine Ring
          </Typography>
          <Typography>
            Charaktereditor · lokal erstellen und per JSON mit Owlbear Rodeo
            austauschen
          </Typography>
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{ flexWrap: "wrap", mt: 2 }}
            component="nav"
            aria-label="Editor-Navigation"
          >
            <Button
              startIcon={<GroupsOutlinedIcon />}
              onClick={() => navigate("")}
            >
              Meine Helden
            </Button>
            {route && route !== "create" && (
              <Button
                variant="outlined"
                startIcon={<PersonAdd />}
                onClick={() => navigate("create")}
              >
                Neuen Helden erstellen
              </Button>
            )}
          </Stack>
        </Box>
        <Box component="main" ref={main} tabIndex={-1} sx={{ minWidth: 0 }}>
          {message && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {message}
            </Alert>
          )}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error.message}
            </Alert>
          )}
          {legal ? (
            <LegalPages page={route} />
          ) : route === "create" ? (
            <DraftBoundary enabled={drafts}>
              <CreateContextProvider
                persist={store.create}
                onSaved={(saved) => {
                  void refresh();
                  setMessage("Held lokal gespeichert.");
                  navigate(`hero/${encodeURIComponent(saved.id)}`, true);
                }}
              >
                <CharacterCreation onClose={() => navigate("", true)} />
              </CreateContextProvider>
            </DraftBoundary>
          ) : heroes.isPending ? (
            <CharacterLoading
              variant={route.startsWith("hero/") ? "sheet" : "editor"}
            />
          ) : heroes.error ? (
            <Stack spacing={2}>
              <Alert severity="error">{heroes.error.message}</Alert>
              <Button
                startIcon={<RefreshIcon />}
                onClick={() => void heroes.refetch()}
              >
                Erneut versuchen
              </Button>
            </Stack>
          ) : selectedId ? (
            hero ? (
              <HeroEditor
                key={hero.id}
                hero={hero}
                store={store}
                run={(action) => mutation.mutateAsync(action)}
                busy={mutation.isPending}
                onExport={() => exportJSON(hero.id)}
              />
            ) : (
              <Alert severity="info">
                Dieser Held ist hier nicht gespeichert. Wähle „Meine Helden“
                oder importiere deine JSON-Sicherung.
              </Alert>
            )
          ) : (
            <Stack spacing={2}>
              <Typography variant="h2">Meine Helden</Typography>
              <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{ flexWrap: "wrap", flexShrink: 0 }}
                role="group"
                aria-label="Helden verwalten"
              >
                <Button
                  variant="outlined"
                  startIcon={<PersonAdd />}
                  aria-label="Neuen Helden erstellen"
                  onClick={() => navigate("create")}
                >
                  Neu
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<FileDownloadOutlined />}
                  disabled={!heroes.data?.length || mutation.isPending}
                  onClick={() => exportJSON()}
                >
                  Export
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<FileUploadOutlined />}
                  component="label"
                  disabled={mutation.isPending}
                >
                  Import
                  <input
                    type="file"
                    hidden
                    aria-label="JSON importieren"
                    accept=".json,application/json"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (file)
                        mutation.mutate(async () => {
                          const count = await store.importJSON(
                            await file.text(),
                          );
                          setMessage(
                            `${count} Helden als neue Kopien importiert.`,
                          );
                        });
                    }}
                  />
                </Button>
              </Stack>

              {heroes.data?.length === 0 && (
                <Typography>
                  Noch keine Helden gespeichert. Erstelle einen Helden oder
                  importiere eine JSON-Sicherung.
                </Typography>
              )}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
                  gap: 2,
                }}
              >
                {heroes.data?.map((item) => (
                  <Card
                    key={item.id}
                    component="article"
                    aria-label={item.name}
                  >
                    <CardContent>
                      <Stack spacing={1}>
                        <Avatar
                          src={item.portrait?.dataUrl}
                          alt={`Porträt von ${item.name}`}
                        >
                          {item.name.at(0)}
                        </Avatar>
                        <Typography
                          variant="h3"
                          sx={{ overflowWrap: "anywhere" }}
                        >
                          {item.name}
                        </Typography>
                        <Typography>
                          {item.sheet.culture} · {item.sheet.calling}
                        </Typography>
                      </Stack>
                    </CardContent>
                    <CardActions sx={{ flexWrap: "wrap" }}>
                      <Button
                        startIcon={<EditOutlinedIcon />}
                        onClick={() =>
                          navigate(`hero/${encodeURIComponent(item.id)}`)
                        }
                      >
                        Bearbeiten
                      </Button>
                      <Button
                        startIcon={<FileDownloadOutlinedIcon />}
                        disabled={mutation.isPending}
                        onClick={() => exportJSON(item.id)}
                      >
                        JSON exportieren
                      </Button>
                      <Button
                        startIcon={<DeleteOutlineIcon />}
                        color="error"
                        onClick={() => setRemove(item)}
                      >
                        Löschen
                      </Button>
                    </CardActions>
                  </Card>
                ))}
              </Box>
              <Alert severity="info">
                Helden werden nur in diesem Browser gespeichert. Exportiere eine
                JSON-Sicherung für Backups, Gerätewechsel und den Import in
                Owlbear. Ein Import legt neue Kopien an.
              </Alert>
            </Stack>
          )}
        </Box>
        <Divider />
        <Box component="footer">
          <Stack spacing={1}>
            <Stack
              direction="row"
              spacing={2}
              useFlexGap
              sx={{ flexWrap: "wrap" }}
            >
              {(
                [
                  ["impressum", "Impressum"],
                  ["datenschutz", "Datenschutz"],
                  ["hinweise", "Bild- und Rechtehinweise"],
                ] as const
              ).map(([target, label]) => (
                <Link
                  key={target}
                  href={`#${target}`}
                  onClick={(event) => {
                    event.preventDefault();
                    navigate(target);
                  }}
                >
                  {label}
                </Link>
              ))}
            </Stack>
            <Typography variant="body2">
              Unabhängiges Fanprojekt · KI-generierte Illustrationen ·
              Rollenspiel von Free League Publishing · Markenrechte bei
              Middle-earth Enterprises und den jeweiligen Rechteinhabern.
            </Typography>
          </Stack>
        </Box>
      </Stack>
      <Dialog
        open={!!remove}
        onClose={() => setRemove(null)}
        aria-labelledby="delete-editor-hero"
      >
        <DialogTitle id="delete-editor-hero" variant="h3">
          Held löschen?
        </DialogTitle>
        <DialogContent>
          „{remove?.name}“ wird aus diesem Editor gelöscht. Exportierte Dateien
          und Kopien in Owlbear bleiben erhalten.
        </DialogContent>
        <DialogActions>
          <Button startIcon={<CloseIcon />} onClick={() => setRemove(null)}>
            Abbrechen
          </Button>
          <Button
            color="error"
            disabled={mutation.isPending}
            onClick={() => {
              if (remove)
                mutation.mutate(async () => {
                  await store.remove(remove.id);
                  setRemove(null);
                  setMessage("Held gelöscht.");
                });
            }}
          >
            Endgültig löschen
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

function HeroEditor({
  hero,
  store,
  run,
  busy,
  onExport,
}: {
  hero: Character;
  store: EditorRepository;
  run: (action: () => Promise<unknown>) => Promise<unknown>;
  busy: boolean;
  onExport: () => void;
}) {
  const [name, setName] = useState(hero.name);
  useUnsavedChanges(name !== hero.name);
  return (
    <Stack spacing={2}>
      <Typography variant="h2">Held bearbeiten</Typography>
      <Stack
        component="form"
        spacing={1}
        direction={{ xs: "column", sm: "row" }}
        onSubmit={(event) => {
          event.preventDefault();
          void run(() => store.rename(hero.id, name)).catch(() => {});
        }}
      >
        <TextField
          label="Name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={busy}
        />
        <Button
          startIcon={<SaveOutlinedIcon />}
          type="submit"
          disabled={busy || !name.trim()}
        >
          Namen speichern
        </Button>
        <Button
          variant="outlined"
          startIcon={<FileDownloadOutlined />}
          disabled={busy}
          onClick={onExport}
        >
          JSON exportieren
        </Button>
      </Stack>
      <PortraitEditor
        culture={hero.sheet.culture}
        calling={hero.sheet.calling}
        name={hero.name}
        portrait={hero.portrait}
        disabled={busy}
        onChange={async (portrait) => {
          await run(() => store.portrait(hero.id, portrait));
        }}
      />
      <Typography>
        Bearbeite Name, Porträt, aktuelle Ressourcen und Inventar. Die
        Erstellungswerte und Fertigkeiten sind zur Ansicht verfügbar.
      </Typography>
      <CharacterSheetContext.Provider
        value={{
          character: hero,
          isLoading: false,
          saveCurrentStats: async (patch, options) => {
            await run(() => store.resources(hero.id, patch, options));
          },
          saveEquipment: async (command) => {
            await run(() => store.equipment(hero.id, command));
          },
          setMetadataValue: async () => {},
          attributeCheck: async () => {},
          attackCheck: async () => {},
        }}
      >
        <Sheet />
      </CharacterSheetContext.Provider>
    </Stack>
  );
}

function DraftBoundary({
  enabled,
  children,
}: {
  enabled: boolean;
  children: import("react").ReactNode;
}) {
  return enabled ? (
    <CreationDraftProvider>{children}</CreationDraftProvider>
  ) : (
    children
  );
}
