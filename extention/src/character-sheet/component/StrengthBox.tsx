import useCharacterSheet from "../hook/useCharacterSheet.ts";
import Attribute from "./Attribute.tsx";

export default function StrengthBox() {
  const { character, setMetadataValue } = useCharacterSheet();

  async function handleValueChange(value: number) {
    await setMetadataValue("strength", value);
  }

  return (
    <Attribute
      title="kraft"
      value={character?.sheet.strength || 0}
      derivedValue={character?.sheet.endurance || 0}
      derivedValueLabel="Ausdauer"
      onValueChange={handleValueChange}
    />
  );
}
