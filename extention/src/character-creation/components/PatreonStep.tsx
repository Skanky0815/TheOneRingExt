import { useDraftState } from "../drafts/context";
import { CreationCardGrid } from "./CreationCardGrid";
import { CreationStepLayout } from "./CreationStepLayout";
import { Alert, TextField, Typography } from "@mui/material";
import { StepActions } from "./StepActions.tsx";
import useCreate from "../hook/useCreate";
import { findPatron, PATRONS, startingFellowship } from "../../assets/Patrons";
import PatronCard from "./PatronCard";
import { PREPARED_PATRONS } from "../../assets/PreparedPatrons";
import { PreparedPatronCard } from "./PreparedPatronCard";

interface PatreonStepProps {
  onNext: () => void;
  onBack: () => void;
}

export const PatreonStep = ({ onNext, onBack }: PatreonStepProps) => {
  const { patronSelection, setPatron } = useCreate();
  const [id, setId] = useDraftState("patronId", patronSelection?.id ?? "");
  const [base, setBase] = useDraftState(
    "patronBase",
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
    <CreationStepLayout
      title="Gönner"
      actions={
        <StepActions
          onNext={() => {
            if (!valid) return;
            setPatron(id, value);
            onNext();
          }}
          onBack={onBack}
          nextDisabled={!valid}
        />
      }
    >
      <Typography>
        Übernimm den gemeinsam gewählten Gönner und Gemeinschaftsgrundwert
        deiner Gruppe. Die Auswahl wird lokal in diesem Helden gespeichert.
      </Typography>
      <CreationCardGrid maxColumns={2} label="Gönner der Gruppe">
        {PATRONS.map((option) => (
          <PatronCard
            key={option.id}
            patron={option}
            selected={option.id === id}
            onSelect={setId}
          />
        ))}
        {PREPARED_PATRONS.map((option) => (
          <PreparedPatronCard key={option.id} patron={option} />
        ))}
      </CreationCardGrid>
      <TextField
        label="Gemeinschaft ohne Gönnerbonus"
        type="number"
        value={base}
        onChange={(event) => setBase(event.target.value)}
        helperText="Gruppenwert einschließlich anderer Einflüsse (Breeblut: +1 pro Mensch aus Bree), aber ohne den hier addierten Gönnerbonus. Keine automatische Synchronisierung mit anderen Spielern."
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
    </CreationStepLayout>
  );
};
