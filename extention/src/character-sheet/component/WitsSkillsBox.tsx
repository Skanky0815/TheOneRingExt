import { getAttributeTargetNumber } from "../helper/attributeCheck.ts";
import useCharacterSheet from "../hook/useCharacterSheet.ts";
import SkillBox from "./SkillBox.tsx";

export const WitsSkillsBox = () => {
  const { character } = useCharacterSheet();

  return (
    <SkillBox
      skills={character?.sheet.skills.wits || []}
      tn={getAttributeTargetNumber(character?.sheet.wits || 0)}
    />
  );
};
