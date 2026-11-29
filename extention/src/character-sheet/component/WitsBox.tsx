import { getSheetAttributeTargetNumber } from "../helper/attributeCheck";
import useCharacterSheet from "../hook/useCharacterSheet.ts";
import Attribute from "./Attribute.tsx";

export default function WitsBox() {
  const { character, setMetadataValue } = useCharacterSheet();

  async function handleValueChange(value: number) {
    await setMetadataValue("wits", value);
  }

  return (
    <Attribute
      targetNumber={getSheetAttributeTargetNumber(character?.sheet, "wits")}
      title="verstand"
      value={character?.sheet.wits || 0}
      derivedValue={
        (character?.sheet.parry ?? 0) + (character?.sheet.shield?.parry ?? 0)
      }
      derivedValueLabel="Parade"
      onValueChange={handleValueChange}
    />
  );
}
