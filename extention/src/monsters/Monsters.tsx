import { useRef, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Dialog,
  DialogActions,
  DialogContent,
  Skeleton,
  Stack,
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
import eye from "../assets/img/dice/eye.svg";

export function Monsters() {
  const access = useMonsterAccess();
  const isGameMaster = access.data?.role === "GM";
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
      <Typography variant="h1">Monster</Typography>
      {access.isPending && (
        <Skeleton
          variant="rounded"
          height={100}
          aria-label="Owlbear-Rolle wird geladen"
        />
      )}
      {access.error && (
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
      )}
      {isGameMaster && !access.data?.sceneReady && (
        <Alert severity="info">
          Öffne eine Szene, um Monster-Tokens zu platzieren.
        </Alert>
      )}
      {error && <Alert severity="error">{error}</Alert>}
      {message && <Alert severity="success">{message}</Alert>}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
          gap: 2,
        }}
      >
        {MONSTERS.map((monster) => (
          <Card key={monster.id} component="article" aria-label={monster.name}>
            <CardHeader
              title={monster.name}
              slotProps={{ title: { variant: "h2", component: "h2" } }}
              avatar={
                <Avatar src={monster.token} alt={`Token: ${monster.name}`}>
                  <Box
                    component="img"
                    src={eye}
                    alt="Bild nicht verfügbar"
                    sx={{ width: 32 }}
                  />
                </Avatar>
              }
            />
            <SelectionIllustration
              src={monster.ambience}
              alt={monster.ambienceAlt}
              fit="cover"
            />
            <CardContent>
              <Typography>{monster.description}</Typography>
            </CardContent>
            <CardActions sx={{ flexWrap: "wrap", gap: 1 }}>
              <Button
                startIcon={<InfoOutlined />}
                onClick={() => setSelected(monster)}
              >
                Info
              </Button>
              {isGameMaster && (
                <Button
                  startIcon={<AddLocationAltOutlined />}
                  disabled={busy || !access.data?.sceneReady}
                  onClick={() => void place(monster)}
                >
                  Token platzieren
                </Button>
              )}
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
      >
        {selected && (
          <>
            <DialogContent>
              <MonsterDetails
                monster={selected}
                isGameMaster={isGameMaster}
                titleId="monster-detail-title"
              />
            </DialogContent>
            <DialogActions>
              <Button startIcon={<Close />} onClick={() => setSelected(null)}>
                Schließen
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Stack>
  );
}
