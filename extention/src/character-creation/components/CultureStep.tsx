import { useState } from "react";
import { CreationChoiceCard } from "./CreationChoiceCard";
import { SelectionIllustration } from "./SelectionIllustration";
import { Stack, Typography } from "@mui/material";
import { Cultures } from "../../assets/Cultuers.ts";
import { CultureCard } from "./CultureCard.tsx";
import useCreate from "../hook/useCreate.ts";
import { StepActions } from "./StepActions.tsx";
import { cultureProblems } from "../helper/validateCulture";
import { PREPARED_CULTURES } from "../../assets/PreparedCultures";
import { UnavailableCultureCard } from "./UnavailableCultureCard";

interface CultureStepProps {
  onNext: () => void;
  onBack: () => void;
}

export default function CultureStep({ onNext, onBack }: CultureStepProps) {
  const { selectedCulture, addCulture, cultureChoices } = useCreate();
  const [active, setActive] = useState<string | null>(null);

  return (
    <Stack spacing={2}>
      <Typography variant="h3">Heldenhafte Kulturen</Typography>

      {selectedCulture && (
        <Typography>
          Bei einer anderen Kultur oder anderen kulturellen Kampffähigkeiten
          musst du deine Erfahrungspunkte neu verteilen. Gleiche Auswahlen
          behalten deine Steigerungen.
        </Typography>
      )}
      <>
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
          {Cultures.map((culture) =>
            cultureProblems(culture).length ? (
              <CultureCard
                key={culture.name}
                culture={culture}
                selected={false}
                onSelect={addCulture}
              />
            ) : (
              <CreationChoiceCard
                key={culture.name}
                name={culture.name}
                description={culture.description}
                image={culture.image}
                selected={culture.name === selectedCulture?.name}
                onOpen={() => setActive(culture.name)}
              />
            ),
          )}
          {PREPARED_CULTURES.map((culture) => (
            <UnavailableCultureCard
              key={culture.name}
              name={culture.name}
              description={culture.description}
              illustration={
                <SelectionIllustration
                  src={culture.image}
                  alt={culture.name}
                  fit="cover"
                />
              }
              sourceBook={culture.sourceBook}
            />
          ))}
        </Stack>
      </>
      {Cultures.filter((culture) => culture.name === active).map((culture) => (
        <CultureCard
          key={culture.name}
          culture={culture}
          selected={culture.name === selectedCulture?.name}
          initialChoices={
            culture.name === selectedCulture?.name ? cultureChoices : null
          }
          open
          onCancel={() => setActive(null)}
          onSelect={(...choices) => {
            addCulture(...choices);
            setActive(null);
          }}
        />
      ))}

      <StepActions
        onNext={onNext}
        onBack={onBack}
        nextDisabled={
          active !== null ||
          !selectedCulture ||
          cultureProblems(selectedCulture).length > 0
        }
      />
    </Stack>
  );
}
