import { getSheetAttributeTargetNumber } from "../helper/attributeCheck";
import useCharacterSheet from "../hook/useCharacterSheet.ts";
import Attribute from "./Attribute.tsx";

export default function HeartBox() {
  const { character, setMetadataValue } = useCharacterSheet();

  async function handleValueChange(value: number) {
    await setMetadataValue("heart", value);
  }

  return (
    <Attribute
      targetNumber={getSheetAttributeTargetNumber(character?.sheet, "heart")}
      title="mut"
      value={character?.sheet.heart || 0}
      derivedValue={character?.sheet.hope || 0}
      derivedValueLabel="Hoffnung"
      onValueChange={handleValueChange}
    />
  );
}
