import {
  cultureEquipmentProblem,
  culturalEquipmentLoad,
  equipmentRestrictions,
} from "../../assets/cultureEquipment";
import { useAutoDismiss } from "../../hook/useAutoDismiss";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useRef, useState } from "react";
import {
  ALL_ARMORS,
  ALL_HELM,
  ALL_SHIELDS,
  ALL_WEAPONS,
  type EquipmentType,
} from "../../assets/WarGear";
import { SelectionIllustration } from "../../character-creation/components/SelectionIllustration";
import useCharacterSheet from "../hook/useCharacterSheet";
import { equipmentLoad } from "../helper/currentStats";
import {
  inventoryFor,
  isEquipped,
  weaponHands,
  type EquipmentCommand,
} from "./inventory";

const catalogs = {
  Weapon: ALL_WEAPONS,
  Armor: ALL_ARMORS,
  Helm: ALL_HELM,
  Shield: ALL_SHIELDS,
};
const labels = {
  Weapon: "Waffe",
  Armor: "Rüstung",
  Helm: "Helm",
  Shield: "Schild",
};

export default function EquipmentManager({
  label = "Ausrüstung verwalten",
}: {
  label?: string;
}) {
  const { character, saveEquipment } = useCharacterSheet();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<EquipmentType>("Weapon");
  const [selected, setSelected] = useState(ALL_WEAPONS[1].name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  useAutoDismiss(message, setMessage);
  const locked = useRef(false),
    active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  if (!character) return null;
  const available = catalogs[kind].filter(
    (item) =>
      item.name !== "Waffenlos" &&
      !cultureEquipmentProblem(character.sheet.culture, item),
  );
  const selectedName = available.some((item) => item.name === selected)
    ? selected
    : (available[0]?.name ?? "");
  const inventory = inventoryFor(character.sheet);
  const run = async (command: EquipmentCommand) => {
    if (locked.current || !saveEquipment) return;
    locked.current = true;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await saveEquipment(command);
      if (active.current) setMessage("Ausrüstung gespeichert.");
    } catch (cause) {
      if (active.current)
        setError(
          cause instanceof Error
            ? cause.message
            : "Ausrüstung konnte nicht gespeichert werden.",
        );
    } finally {
      locked.current = false;
      if (active.current) setBusy(false);
    }
  };
  return (
    <>
      <Button
        startIcon={<Inventory2Outlined />}
        size="small"
        variant="outlined"
        onClick={() => {
          setOpen(true);
          setError(null);
          setMessage(null);
        }}
      >
        {label}
      </Button>
      <Dialog
        open={open}
        onClose={() => {
          if (!locked.current) setOpen(false);
        }}
        fullWidth
        maxWidth="md"
        aria-labelledby="equipment-title"
      >
        <DialogTitle
          id="equipment-title"
          sx={{
            fontFamily: "h1.fontFamily",
            color: "primary.main",
            overflowWrap: "anywhere",
          }}
        >
          Ausrüstung von {character.name}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Typography>
              Änderungen werden direkt gespeichert. Wegstecken bzw. Absetzen
              erhält den Gegenstand. Zurückgelassene Ausrüstung kann wieder
              aufgenommen werden.
            </Typography>
            <Typography variant="body2">
              Abgelegte Rüstung und Helm zählen nicht zur Belastung; mitgeführte
              Waffen und Schilde weiterhin. Kampfaktionen werden hier nicht
              automatisch verbraucht.
            </Typography>
            <Typography>
              Belastung: {equipmentLoad(character.sheet)} · Parade:{" "}
              {character.sheet.parry + (character.sheet.shield?.parry ?? 0)} ·
              Schutz: {character.sheet.armor?.protection ?? "—"}{" "}
              {character.sheet.helm?.protection ?? ""}
            </Typography>
            {inventory.migrationNotes.length > 0 && (
              <Alert severity="warning">
                Alte gleichnamige Waffen wurden vorsichtshalber als einzelne
                Gegenstände erhalten: {inventory.migrationNotes.join(", ")}.
                Ihre Anzahl und Belohnungszuordnung bitte prüfen; unklare
                Belohnungstexte bleiben im Bogen erhalten.
              </Alert>
            )}
            <Alert severity="info">
              Kettenhemd und Schild ab Lebensstandard Gewöhnlich; Kettenrüstung
              und großer Schild ab Wohlhabend. Nicht erlaubte Gegenstände
              bleiben ablegbar.
            </Alert>
            {!saveEquipment && (
              <Alert severity="info">
                Diese Anzeigevorschau speichert keine Ausrüstungsänderungen.
              </Alert>
            )}
            {equipmentRestrictions(character.sheet.culture) && (
              <Alert severity="info">
                {equipmentRestrictions(character.sheet.culture)!.description}
              </Alert>
            )}
            {error && <Alert severity="error">{error}</Alert>}
            {message && <Alert severity="success">{message}</Alert>}
            {busy && (
              <Typography role="status">
                Ausrüstung wird gespeichert …
              </Typography>
            )}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
              <TextField
                select
                label="Ausrüstungsart"
                sx={{ minWidth: 160 }}
                slotProps={{ select: { native: true } }}
                value={kind}
                disabled={busy || !saveEquipment}
                onChange={(event) => {
                  const type = event.target.value as EquipmentType;
                  setKind(type);
                  setSelected(catalogs[type][type === "Weapon" ? 1 : 0].name);
                }}
              >
                {Object.entries(labels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </TextField>
              <TextField
                select
                label="Neuer Gegenstand"
                slotProps={{ select: { native: true } }}
                value={selectedName}
                disabled={busy || !saveEquipment}
                onChange={(e) => setSelected(e.target.value)}
                sx={{ flex: 1 }}
              >
                {available.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </TextField>
              <Button
                startIcon={<AddIcon />}
                variant="contained"
                disabled={
                  busy ||
                  !saveEquipment ||
                  !selectedName ||
                  Boolean(
                    cultureEquipmentProblem(character.sheet.culture, {
                      type: kind,
                      name: selectedName,
                    }),
                  )
                }
                onClick={() =>
                  void run({
                    type: "add",
                    id: crypto.randomUUID(),
                    kind,
                    name: selectedName,
                  })
                }
              >
                Hinzufügen
              </Button>
            </Stack>
            <Divider />
            {inventory.items.length === 0 && (
              <Typography>Noch keine Ausrüstung vorhanden.</Typography>
            )}
            <Box
              sx={{
                display: "grid",
                gap: 2,
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                },
              }}
            >
              {inventory.items.map((item, index) => {
                const equipped = isEquipped(inventory, item);
                const weapon = item.gear.type === "Weapon";
                const restriction = cultureEquipmentProblem(
                  character.sheet.culture,
                  item.gear,
                );
                return (
                  <Card
                    variant="outlined"
                    key={item.id}
                    component="section"
                    aria-label={`${item.gear.name} – Gegenstand ${index + 1}`}
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      minWidth: 0,
                    }}
                  >
                    <CardContent>
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1}
                        sx={{
                          alignItems: "flex-start",
                          justifyContent: "space-between",
                        }}
                      >
                        <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                          <Typography
                            variant="h3"
                            sx={{
                              color: "secondary.main",
                              mb: 0,
                              overflowWrap: "anywhere",
                            }}
                          >
                            {item.gear.name}
                          </Typography>
                          <Typography variant="body2">
                            {item.gear.type === "Weapon"
                              ? `Schaden ${item.gear.damage} · Verletzung ${item.hands === 2 && item.alternativeInjury !== null ? item.alternativeInjury : (item.gear.injury ?? "—")} · `
                              : "parry" in item.gear
                                ? `Parade +${item.gear.parry} · `
                                : `Schutz ${item.gear.protection} · `}
                            Belastung{" "}
                            {culturalEquipmentLoad(
                              character.sheet.culture,
                              item.gear,
                            )}
                          </Typography>
                          {item.rewards.length > 0 && (
                            <Typography variant="body2">
                              {item.rewards.join(", ")}
                            </Typography>
                          )}
                        </Stack>
                        <Chip
                          size="small"
                          sx={{ flexShrink: 0 }}
                          label={
                            item.location === "ground"
                              ? "Zurückgelassen"
                              : equipped
                                ? weapon
                                  ? item.hands === 1
                                    ? "Einhändig geführt"
                                    : "Zweihändig geführt"
                                  : "Angelegt"
                                : "Mitgeführt"
                          }
                        />
                      </Stack>
                    </CardContent>
                    {restriction && (
                      <Alert severity="warning">
                        {restriction} Der Gegenstand bleibt erhalten und kann
                        abgelegt oder zurückgelassen werden.
                      </Alert>
                    )}
                    <SelectionIllustration
                      src={item.gear.image}
                      alt={item.gear.name}
                    />
                    <Divider sx={{ mt: "auto" }} />
                    <CardActions
                      disableSpacing
                      sx={{ flexWrap: "wrap", gap: 1, p: 2 }}
                    >
                      {item.location === "ground" ? (
                        <Button
                          variant="contained"
                          size="small"
                          disabled={busy || !saveEquipment}
                          onClick={() =>
                            void run({
                              type: "location",
                              id: item.id,
                              location: "carried",
                            })
                          }
                        >
                          Aufnehmen
                        </Button>
                      ) : (
                        <>
                          {weapon ? (
                            weaponHands(item).map((hands) => (
                              <Button
                                variant="contained"
                                size="small"
                                key={hands}
                                disabled={
                                  busy ||
                                  !saveEquipment ||
                                  Boolean(restriction) ||
                                  (equipped && item.hands === hands)
                                }
                                onClick={() =>
                                  void run({
                                    type: "equip",
                                    id: item.id,
                                    hands,
                                  })
                                }
                              >
                                {hands === 1
                                  ? "Einhändig führen"
                                  : "Zweihändig führen"}
                              </Button>
                            ))
                          ) : (
                            <Button
                              variant="contained"
                              size="small"
                              disabled={
                                busy ||
                                !saveEquipment ||
                                equipped ||
                                Boolean(restriction)
                              }
                              onClick={() =>
                                void run({ type: "equip", id: item.id })
                              }
                            >
                              Anlegen
                            </Button>
                          )}
                          {equipped && (
                            <Button
                              variant="contained"
                              size="small"
                              disabled={busy || !saveEquipment}
                              onClick={() =>
                                void run({ type: "unequip", id: item.id })
                              }
                            >
                              {weapon ? "Wegstecken" : "Ablegen"}
                            </Button>
                          )}
                          <Button
                            variant="contained"
                            size="small"
                            disabled={busy || !saveEquipment}
                            onClick={() =>
                              void run({
                                type: "location",
                                id: item.id,
                                location: "ground",
                              })
                            }
                          >
                            Zurücklassen
                          </Button>
                        </>
                      )}
                    </CardActions>
                  </Card>
                );
              })}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            startIcon={<CloseIcon />}
            disabled={busy}
            onClick={() => setOpen(false)}
          >
            Schließen
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
