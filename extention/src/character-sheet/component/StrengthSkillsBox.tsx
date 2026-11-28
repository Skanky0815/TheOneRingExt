import { getAttributeTargetNumber } from "../helper/attributeCheck.ts";
import useCharacterSheet from "../hook/useCharacterSheet.ts";
import SkillBox from "./SkillBox.tsx";

export const StrengthSkillsBox = () => {
  const { character } = useCharacterSheet();

  return (
    <SkillBox
      skills={character?.sheet.skills.strength || []}
      tn={getAttributeTargetNumber(character?.sheet.strength || 0)}
    />
  );
};
