import { getSheetAttributeTargetNumber } from "../helper/attributeCheck.ts";
import useCharacterSheet from "../hook/useCharacterSheet.ts";
import SkillBox from "./SkillBox.tsx";

export const WitsSkillsBox = () => {
  const { character } = useCharacterSheet();

  return (
    <SkillBox
      skills={character?.sheet.skills.wits || []}
      tn={getSheetAttributeTargetNumber(character?.sheet, "wits")}
    />
  );
};
