import useCharacterSheet from "../hook/useCharacterSheet.ts";
import SkillBox from "./SkillBox.tsx";

export const HeartSkillsBox = () => {
  const { character } = useCharacterSheet();

  return (
    <SkillBox
      skills={character?.sheet.skills.heart || []}
      tn={character?.sheet.heart || 0}
    />
  );
};
