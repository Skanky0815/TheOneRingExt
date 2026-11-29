import { getSheetAttributeTargetNumber } from "../helper/attributeCheck.ts";
import useCharacterSheet from "../hook/useCharacterSheet.ts";
import SkillBox from "./SkillBox.tsx";

export const HeartSkillsBox = () => {
  const { character } = useCharacterSheet();

  return (
    <SkillBox
      skills={character?.sheet.skills.heart || []}
      tn={getSheetAttributeTargetNumber(character?.sheet, "heart")}
    />
  );
};
