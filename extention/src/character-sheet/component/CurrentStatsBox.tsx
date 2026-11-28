import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { EmptyBox, FilledBox } from "../../component/Rating";
import useCharacterSheet from "../hook/useCharacterSheet";
import {
  equipmentLoad,
  isWeary,
  isMiserable,
  type CurrentStatsOptions,
  type CurrentStats,
} from "../helper/currentStats";

type NumericField = "endurance" | "hope" | "fatigue" | "shadow" | "shadowScars";
const numericFields: NumericField[] = [
  "endurance",
  "hope",
  "fatigue",
  "shadow",
  "shadowScars",
];
const labels: Record<NumericField, string> = {
  endurance: "Aktuelle Ausdauer",
  hope: "Aktuelle Hoffnung",
  fatigue: "Erschöpfung",
  shadow: "Schatten (gesamt)",
  shadowScars: "Davon Schattenmale",
};

function StatsForm({
  stats,
  maximumEndurance,
  maximumHope,
  onSave,
}: {
  stats: CurrentStats;
  maximumEndurance: number;
  maximumHope: number;
  onSave: (
    patch: Partial<CurrentStats>,
    options?: CurrentStatsOptions,
  ) => Promise<void>;
}) {
  const [draft, setDraft] = useState(() => ({
    endurance: String(stats.endurance),
    hope: String(stats.hope),
    fatigue: String(stats.fatigue),
    shadow: String(stats.shadow),
    shadowScars: String(stats.shadowScars),
    wounded: stats.wounded,
    injury: stats.injury,
  }));
  const [inputError, setInputError] = useState<string | null>(null);
  const [healScarsAtYule, setHealScarsAtYule] = useState(false);
  const mutation = useMutation({
    mutationFn: (patch: Partial<CurrentStats>) =>
      onSave(patch, { healScarsAtYule }),
  });
  const maximum = (key: NumericField) =>
    key === "endurance"
      ? maximumEndurance
      : key === "hope"
        ? maximumHope
        : undefined;
  const invalid = (key: NumericField) => {
    const value = Number(draft[key]);
    const max = maximum(key);
    return (
      !draft[key].trim() ||
      !Number.isSafeInteger(value) ||
      value < 0 ||
      (max !== undefined && value > max)
    );
  };
  const changed =
    numericFields.some((key) => draft[key] !== String(stats[key])) ||
    draft.wounded !== stats.wounded ||
    draft.injury !== stats.injury;
  const save = () => {
    if (numericFields.some(invalid)) {
      setInputError("Bitte die markierten Werte korrigieren.");
      return;
    }
    const patch: Partial<CurrentStats> = {};
    for (const key of numericFields)
      if (Number(draft[key]) !== stats[key]) patch[key] = Number(draft[key]);
    if (draft.wounded !== stats.wounded) patch.wounded = draft.wounded;
    if (draft.injury !== stats.injury) patch.injury = draft.injury;
    setInputError(null);
    if (Number(draft.shadowScars) > Number(draft.shadow)) {
      setInputError(
        "Schattenmale sind Teil des Gesamt-Schattens. Dieser darf nicht kleiner als die Anzahl der Schattenmale sein.",
      );
      return;
    }
    if (Number(draft.shadowScars) < stats.shadowScars && !healScarsAtYule) {
      setInputError("Schattenmale können nur beim Julfest geheilt werden.");
      return;
    }
    mutation.mutate(patch);
  };
  return (
    <Box
      component="form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <Stack spacing={2}>
        {(inputError || mutation.error) && (
          <Alert severity="error">
            {inputError || mutation.error?.message}
          </Alert>
        )}
        <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", gap: 2 }}>
          {numericFields.map((key) => (
            <TextField
              key={key}
              label={labels[key]}
              type="number"
              size="small"
              value={draft[key]}
              disabled={mutation.isPending}
              error={invalid(key)}
              onChange={(event) =>
                setDraft((previous) => ({
                  ...previous,
                  [key]: event.target.value,
                }))
              }
              slotProps={{ htmlInput: { min: 0, max: maximum(key), step: 1 } }}
              helperText={
                invalid(key)
                  ? `Ganze Zahl ab 0${maximum(key) !== undefined ? ` bis ${maximum(key)}` : ""} eingeben.`
                  : maximum(key) !== undefined
                    ? `Maximum: ${maximum(key)}`
                    : " "
              }
              sx={{ width: 160 }}
            />
          ))}
        </Stack>
        <Typography variant="body2">
          Schattenmale sind im Gesamt-Schatten enthalten. Sie bleiben beim
          Senken des Schattens erhalten und können nur beim Julfest geheilt
          werden. Beim Heilen auch den Gesamt-Schatten entsprechend senken.
        </Typography>
        {stats.shadowScars > 0 && (
          <FormControlLabel
            label="Schattenmale beim Julfest heilen"
            control={
              <Checkbox
                checked={healScarsAtYule}
                disabled={mutation.isPending}
                onChange={(event) => setHealScarsAtYule(event.target.checked)}
              />
            }
          />
        )}
        <FormControlLabel
          label="Verwundet"
          control={
            <Checkbox
              checked={draft.wounded}
              disabled={mutation.isPending}
              checkedIcon={<FilledBox />}
              icon={<EmptyBox />}
              onChange={(event) =>
                setDraft((previous) => ({
                  ...previous,
                  wounded: event.target.checked,
                }))
              }
            />
          }
        />
        <TextField
          label="Verletzung"
          value={draft.injury}
          disabled={mutation.isPending}
          size="small"
          fullWidth
          onChange={(event) =>
            setDraft((previous) => ({
              ...previous,
              injury: event.target.value,
            }))
          }
        />
        <Button
          type="submit"
          variant="outlined"
          disabled={!changed || mutation.isPending}
          loading={mutation.isPending}
        >
          Aktuelle Werte speichern
        </Button>
      </Stack>
    </Box>
  );
}

export default function CurrentStatsBox() {
  const { character, saveCurrentStats } = useCharacterSheet();
  const [message, setMessage] = useState<string | null>(null);
  if (!character) return null;
  const stats = character.sheet.currentStats;
  const load = equipmentLoad(character.sheet);
  return (
    <Stack spacing={2}>
      <Typography variant="h4">Aktuelle Werte und Zustände</Typography>
      <Typography variant="body2">
        Belastung (Ausrüstung): {load} · Gesamtbelastung mit Erschöpfung:{" "}
        {load + stats.fatigue}
      </Typography>
      <FormControlLabel
        label="Erschöpft"
        control={
          <Checkbox
            disabled
            checked={isWeary(stats.endurance, load, stats.fatigue)}
            checkedIcon={<FilledBox />}
            icon={<EmptyBox />}
          />
        }
      />
      <FormControlLabel
        label="Verzweifelt"
        control={
          <Checkbox
            disabled
            checked={isMiserable(stats.hope, stats.shadow)}
            checkedIcon={<FilledBox />}
            icon={<EmptyBox />}
          />
        }
      />
      <Typography variant="body2">
        Erschöpft und Verzweifelt werden aus den gespeicherten Werten berechnet.
        Verwundung und Verletzung werden von Hand gepflegt.
      </Typography>
      {message && (
        <Alert severity="success" onClose={() => setMessage(null)}>
          {message}
        </Alert>
      )}
      <StatsForm
        key={`${character.id}:${JSON.stringify(stats)}`}
        stats={stats}
        maximumEndurance={character.sheet.endurance}
        maximumHope={character.sheet.hope}
        onSave={async (patch, options) => {
          setMessage(null);
          await saveCurrentStats(patch, options);
          setMessage("Aktuelle Werte gespeichert.");
        }}
      />
    </Stack>
  );
}
