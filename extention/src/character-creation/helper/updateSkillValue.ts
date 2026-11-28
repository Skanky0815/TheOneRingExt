import type {
  Skill,
  Skills,
} from "../../character-sheet/context/CharacterSheetContext.tsx";

export default function updateSkillValue(
  prevSkills: Skills,
  skill: Skill,
  newValue: number,
): Skills {
  const findSkill = (s: Skill) => s.name === skill.name;
  const updateSkillValue = (s: Skill) =>
    s.name === skill.name ? { ...s, value: newValue } : s;

  const strengthSkill = prevSkills.strength.find(findSkill);
  if (strengthSkill) {
    return {
      ...prevSkills,
      strength: prevSkills.strength.map(updateSkillValue),
    };
  }

  const heartSkill = prevSkills.heart.find(findSkill);
  if (heartSkill) {
    return {
      ...prevSkills,
      heart: prevSkills.heart.map(updateSkillValue),
    };
  }

  const witsSkill = prevSkills.wits.find(findSkill);
  if (witsSkill) {
    return {
      ...prevSkills,
      wits: prevSkills.wits.map(updateSkillValue),
    };
  }

  return prevSkills;
}
