import { useUnsavedChanges } from "../../hook/useUnsavedChanges";
import { useAutoDismiss } from "../../hook/useAutoDismiss";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import ValueInput from "./ValueInput";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
  Tooltip,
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
  load,
  onSave,
}: {
  stats: CurrentStats;
  maximumEndurance: number;
  maximumHope: number;
  load: number;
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
  useUnsavedChanges(changed);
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
  const field = (
    key: NumericField,
    label?: string,
    labelPosition: "top" | "bottom" = "bottom",
  ) => (
    <ValueInput
      value={stats[key]}
      inputValue={draft[key]}
      inputLabel={labels[key]}
      size={key === "endurance" || key === "hope" ? "large" : "normal"}
      label={label}
      labelPosition={labelPosition}
      min={0}
      max={maximum(key)}
      disabled={mutation.isPending}
      error={invalid(key)}
      onInputValueChange={(value) =>
        setDraft((previous) => ({ ...previous, [key]: value }))
      }
    />
  );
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
        <Stack
          direction="row"
          useFlexGap
          sx={{ flexWrap: "wrap", justifyContent: "center", gap: 2, pt: 1 }}
        >
          <Box sx={{ flex: "1 1 135px", textAlign: "center" }}>
            <Typography variant="h4">Aktuelle Ausdauer</Typography>
            <Typography variant="body2">Maximum: {maximumEndurance}</Typography>
            <Stack
              direction="row"
              spacing={-2}
              sx={{ justifyContent: "center", mt: 3, mb: 3 }}
            >
              <Stack>
                <ValueInput
                  label="Belastung"
                  inputLabel="Belastung durch Ausrüstung"
                  value={load}
                  labelPosition="top"
                  disabled
                />
                {field("fatigue", "Erschöpfung")}
              </Stack>
              {field("endurance")}
            </Stack>
            <Typography variant="body2">
              Gesamtbelastung: {load + stats.fatigue}
            </Typography>
          </Box>
          <Box sx={{ flex: "1 1 135px", textAlign: "center" }}>
            <Typography variant="h4">Aktuelle Hoffnung</Typography>
            <Typography variant="body2">Maximum: {maximumHope}</Typography>
            <Stack
              direction="row"
              spacing={-2}
              sx={{ justifyContent: "center", mt: 3, mb: 3 }}
            >
              {field("hope")}
              <Stack>
                {field("shadow", "Schatten", "top")}
                <Tooltip title="Schattenmale sind im Gesamt-Schatten enthalten. Sie bleiben bei normalem Schattenabbau erhalten und können nur beim Julfest geheilt werden. Beim Heilen auch den Gesamt-Schatten senken.">
                  <Box tabIndex={0} sx={{ display: "flex" }}>
                    {field("shadowScars", "Schattenmale")}
                  </Box>
                </Tooltip>
              </Stack>
            </Stack>
          </Box>
        </Stack>
        {numericFields.filter(invalid).map((key) => (
          <Typography key={key} variant="body2" color="error">
            {labels[key]}: Ganze Zahl ab 0
            {maximum(key) !== undefined ? ` bis ${maximum(key)}` : ""} eingeben.
          </Typography>
        ))}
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
        <Typography variant="h4" sx={{ textAlign: "center" }}>
          Zustände
        </Typography>
        <Stack
          direction="row"
          useFlexGap
          sx={{ flexWrap: "wrap", gap: 2, alignItems: "center" }}
        >
          <Stack
            sx={{
              "& .MuiFormControlLabel-root": { m: 0 },
              "& .MuiCheckbox-root": { p: 0.5, mr: 0.5 },
            }}
          >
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
          </Stack>
          <Box sx={{ flex: "1 1 140px", minWidth: 0 }}>
            <TextField
              label="Verletzung"
              value={draft.injury}
              disabled={mutation.isPending}
              size="small"
              fullWidth
              variant="standard"
              onChange={(event) =>
                setDraft((previous) => ({
                  ...previous,
                  injury: event.target.value,
                }))
              }
            />
          </Box>
        </Stack>
        <Typography variant="body2">
          Erschöpft und Verzweifelt werden automatisch aus den gespeicherten
          Werten berechnet.
        </Typography>
        <Button
          startIcon={<SaveOutlinedIcon />}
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
  useAutoDismiss(message, setMessage);
  if (!character) return null;
  const stats = character.sheet.currentStats;
  const load = equipmentLoad(character.sheet);
  return (
    <Stack spacing={2} sx={{ width: "100%", maxWidth: 440, mx: "auto" }}>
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
        load={load}
        onSave={async (patch, options) => {
          setMessage(null);
          await saveCurrentStats(patch, options);
          setMessage("Aktuelle Werte gespeichert.");
        }}
      />
    </Stack>
  );
}
