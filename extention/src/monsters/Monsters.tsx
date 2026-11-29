import { useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  Dialog,
  DialogContent,
  IconButton,
  MenuItem,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import AddLocationAltOutlined from "@mui/icons-material/AddLocationAltOutlined";
import Close from "@mui/icons-material/Close";
import { SelectionIllustration } from "../character-creation/components/SelectionIllustration";
import { useAutoDismiss } from "../hook/useAutoDismiss";
import { MONSTERS, type Monster } from "./catalog";
import { MonsterDetails } from "./MonsterDetails";
import { placeMonster } from "./monsterTokens";
import { useMonsterAccess } from "./useMonsterAccess";
import { filterMonsters } from "./filterMonsters";
import { ExtensionPageHeader } from "../component/ExtensionPageHeader";

const monsterTypes = [...new Set(MONSTERS.map((monster) => monster.type))].sort(
  (a, b) => a.localeCompare(b, "de"),
);

export function Monsters() {
  const access = useMonsterAccess();
  return (
    <Stack spacing={2}>
      <ExtensionPageHeader title="Monster" />
      {access.error ? (
        <Alert
          severity="error"
          action={
            <Button onClick={() => void access.refetch()}>
              Erneut versuchen
            </Button>
          }
        >
          {access.error.message}
        </Alert>
      ) : access.isPending ? (
        <Skeleton
          variant="rounded"
          height={100}
          aria-label="Owlbear-Rolle wird geladen"
        />
      ) : access.data?.role !== "GM" ? (
        <Alert severity="info">
          Die Monsterliste steht nur der Spielleitung zur Verfügung.
        </Alert>
      ) : (
        <MonsterList sceneReady={access.data.sceneReady} />
      )}
    </Stack>
  );
}

function MonsterList({ sceneReady }: { sceneReady: boolean }) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const filtered = filterMonsters(MONSTERS, search, type);
  const resetFilters = () => {
    setSearch("");
    setType("");
  };
  const [selected, setSelected] = useState<Monster | null>(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  useAutoDismiss(message, setMessage);
  const place = async (monster: Monster) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await placeMonster(monster);
      setMessage(`${monster.name} auf dem Spielfeld platziert.`);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Token konnte nicht platziert werden.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return (
    <Stack spacing={2}>
      <Stack
        direction="row"
        spacing={2}
        useFlexGap
        sx={{ flexWrap: "wrap", alignItems: "center" }}
      >
        <TextField
          label="Monster suchen"
          type="search"
          size="small"
          fullWidth
          sx={{ flex: "1 1 220px" }}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <TextField
          select
          label="Typ"
          size="small"
          value={type}
          slotProps={{
            select: { displayEmpty: true },
            inputLabel: { shrink: true },
          }}
          onChange={(event) => setType(event.target.value)}
          sx={{ flex: "0 1 140px", minWidth: 120 }}
        >
          <MenuItem value="">Alle Typen</MenuItem>
          {monsterTypes.map((name) => (
            <MenuItem key={name} value={name}>
              {name}
            </MenuItem>
          ))}
        </TextField>
        <Button
          size="small"
          disabled={!search.trim() && !type}
          onClick={resetFilters}
          sx={{ flexShrink: 0 }}
        >
          Filter zurücksetzen
        </Button>
      </Stack>
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}
      >
        <Typography variant="body2" role="status" aria-live="polite">
          {filtered.length} von {MONSTERS.length} Monstern
        </Typography>
      </Stack>
      {!sceneReady && (
        <Alert severity="info">
          Öffne eine Szene, um Monster-Tokens zu platzieren.
        </Alert>
      )}
      {error && <Alert severity="error">{error}</Alert>}
      {message && <Alert severity="success">{message}</Alert>}
      {filtered.length === 0 && (
        <Typography>Keine Monster gefunden.</Typography>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: 2,
        }}
      >
        {filtered.map((monster) => (
          <Card
            key={monster.id}
            component="article"
            aria-label={monster.name}
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "80px minmax(0, 1fr)",
                sm: "96px minmax(0, 1fr) auto",
              },
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                gridRow: { xs: "1 / span 2", sm: "1" },
                alignSelf: "stretch",
                display: "flex",
              }}
            >
              <SelectionIllustration
                src={monster.ambience}
                alt={monster.ambienceAlt}
                fit="cover"
              />
            </Box>
            <Typography
              variant="h2"
              component="h2"
              sx={{ px: 2, py: 1, overflowWrap: "anywhere", minWidth: 0 }}
            >
              {monster.name}
            </Typography>
            <CardActions
              sx={{
                flexWrap: "wrap",
                gap: 1,
                gridColumn: { xs: 2, sm: 3 },
                gridRow: { sm: 1 },
              }}
            >
              <Button
                startIcon={<InfoOutlined />}
                onClick={() => setSelected(monster)}
              >
                Info
              </Button>
              <Button
                startIcon={<AddLocationAltOutlined />}
                disabled={busy || !sceneReady}
                onClick={() => void place(monster)}
              >
                Hinzufügen
              </Button>
            </CardActions>
          </Card>
        ))}
      </Box>
      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        fullWidth
        maxWidth="sm"
        aria-labelledby="monster-detail-title"
        slotProps={{
          paper: {
            sx: {
              bgcolor: "transparent",
              backgroundImage: "none",
              boxShadow: "none",
            },
          },
        }}
      >
        {selected && (
          <DialogContent sx={{ p: 0 }}>
            <MonsterDetails
              monster={selected}
              isGameMaster
              titleId="monster-detail-title"
              action={
                <IconButton
                  aria-label="Monster-Info schließen"
                  onClick={() => setSelected(null)}
                >
                  <Close />
                </IconButton>
              }
            />
          </DialogContent>
        )}
      </Dialog>
    </Stack>
  );
}
