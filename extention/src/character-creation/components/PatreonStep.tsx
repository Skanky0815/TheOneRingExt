import { Alert, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { StepActions } from "./StepActions.tsx";
import useCreate from "../hook/useCreate";
import { findPatron, PATRONS, startingFellowship } from "../../assets/Patrons";

interface PatreonStepProps {
  onNext: () => void;
  onBack: () => void;
}

export const PatreonStep = ({ onNext, onBack }: PatreonStepProps) => {
  const { patronSelection, setPatron } = useCreate();
  const [id, setId] = useState(patronSelection?.id ?? "");
  const [base, setBase] = useState(
    patronSelection ? String(patronSelection.base) : "",
  );
  const patron = findPatron(id);
  const value = Number(base);
  const valid = Boolean(
    patron &&
    base.trim() &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    Number.isSafeInteger(value + patron.bonus),
  );
  return (
    <Stack spacing={2}>
      <Typography variant="h3">Gönner</Typography>
      <Typography>
        Übernimm den gemeinsam gewählten Gönner und Gemeinschaftsgrundwert
        deiner Gruppe. Die Auswahl wird lokal in diesem Helden gespeichert.
      </Typography>
      <TextField
        select
        label="Gönner der Gruppe"
        value={id}
        onChange={(event) => setId(event.target.value)}
      >
        {PATRONS.map((option) => (
          <MenuItem key={option.id} value={option.id}>
            {option.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        label="Gemeinschaft ohne Gönnerbonus"
        type="number"
        value={base}
        onChange={(event) => setBase(event.target.value)}
        helperText="Gruppenwert einschließlich anderer Einflüsse, aber ohne den hier addierten Gönnerbonus. Keine automatische Synchronisierung mit anderen Spielern."
        error={
          Boolean(base.trim()) && (!Number.isSafeInteger(value) || value < 0)
        }
        slotProps={{ htmlInput: { min: 0, step: 1 } }}
      />
      {patron && (
        <>
          <Typography>
            Gönnerbonus: +{patron.bonus}
            {valid
              ? ` · Gemeinschaft gesamt: ${startingFellowship(value, id)}`
              : ""}
          </Typography>
          <Alert severity="info">
            {patron.effect} Situative Wirkungen werden gemeinsam am Spieltisch
            angewandt; hier erfolgt keine automatische Abbuchung.
          </Alert>
        </>
      )}
      <StepActions
        onNext={() => {
          if (!valid) return;
          setPatron(id, value);
          onNext();
        }}
        onBack={onBack}
        nextDisabled={!valid}
      />
    </Stack>
  );
};
