import { useDraftState } from "../drafts/context";
import { CreationCardGrid } from "./CreationCardGrid";
import { CreationStepLayout } from "./CreationStepLayout";
import { CALLING_ILLUSTRATIONS } from "../../assets/illustrations";
import { CreationChoiceCard } from "./CreationChoiceCard";
import { Callings } from "../../assets/Callings.ts";
import { CallingCard } from "./CallingCard.tsx";
import useCreate from "../hook/useCreate.ts";
import { StepActions } from "./StepActions.tsx";
import { PREPARED_CALLINGS } from "../../assets/PreparedCallings";
import { PreparedCallingCard } from "./PreparedCallingCard";

interface CallingProps {
  onNext: () => void;
  onBack: () => void;
}

export const CallingStep = ({ onNext, onBack }: CallingProps) => {
  const {
    selectedCalling,
    addCalling,
    callingFavorites,
    callingSpecialization,
  } = useCreate();
  const [active, setActive] = useDraftState<string | null>(
    "callingActive",
    null,
  );

  return (
    <CreationStepLayout
      title="Berufungen"
      actions={
        <StepActions
          onNext={onNext}
          onBack={onBack}
          nextDisabled={
            active !== null ||
            !selectedCalling ||
            Boolean(
              selectedCalling.distinctiveFeatureOptions &&
              !selectedCalling.distinctiveFeatureOptions.includes(
                callingSpecialization ?? "",
              ),
            )
          }
        />
      }
    >
      <>
        <CreationCardGrid maxColumns={2}>
          {Callings.map((calling) => (
            <CreationChoiceCard
              key={calling.name}
              name={calling.name}
              description={calling.description}
              image={CALLING_ILLUSTRATIONS[calling.name]}
              selected={calling.name === selectedCalling?.name}
              onOpen={() => setActive(calling.name)}
            />
          ))}
          {PREPARED_CALLINGS.map((calling) => (
            <PreparedCallingCard key={calling.name} calling={calling} />
          ))}
        </CreationCardGrid>
      </>
      {Callings.filter((calling) => calling.name === active).map((calling) => (
        <CallingCard
          key={calling.name}
          calling={calling}
          selected={calling.name === selectedCalling?.name}
          initialFavorites={
            calling.name === selectedCalling?.name ? callingFavorites : []
          }
          initialSpecialization={
            calling.name === selectedCalling?.name
              ? callingSpecialization
              : undefined
          }
          open
          onCancel={() => setActive(null)}
          onSelect={(...choices) => {
            addCalling(...choices);
            setActive(null);
          }}
        />
      ))}
    </CreationStepLayout>
  );
};
