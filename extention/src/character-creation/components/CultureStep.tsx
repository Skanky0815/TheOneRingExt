import { useDraftState } from "../drafts/context";
import { CreationCardGrid } from "./CreationCardGrid";
import { CreationStepLayout } from "./CreationStepLayout";
import { CreationChoiceCard } from "./CreationChoiceCard";
import { SelectionIllustration } from "./SelectionIllustration";
import { Typography } from "@mui/material";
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
  const [active, setActive] = useDraftState<string | null>(
    "cultureActive",
    null,
  );

  return (
    <CreationStepLayout
      title="Heldenhafte Kulturen"
      actions={
        <StepActions
          onNext={onNext}
          onBack={onBack}
          nextDisabled={
            active !== null ||
            !selectedCulture ||
            cultureProblems(selectedCulture).length > 0
          }
        />
      }
    >
      {selectedCulture && (
        <Typography>
          Bei einer anderen Kultur oder anderen kulturellen Kampffähigkeiten
          musst du deine Erfahrungspunkte neu verteilen. Gleiche Auswahlen
          behalten deine Steigerungen.
        </Typography>
      )}
      <>
        <CreationCardGrid maxColumns={2}>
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
        </CreationCardGrid>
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
    </CreationStepLayout>
  );
}
