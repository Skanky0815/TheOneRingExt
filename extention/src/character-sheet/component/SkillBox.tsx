import { Box } from "@mui/material";
import SkillRow from "./SkillRow.tsx";
import type { Skill } from "../context/CharacterSheetContext.tsx";

interface SkillBoxProps {
  skills: Skill[];
  tn: number;
}

export default function SkillBox({ skills, tn }: SkillBoxProps) {
  return (
    <Box>
      {skills.map((skill) => (
        <SkillRow key={skill.name} skill={skill} tn={tn} />
      ))}
    </Box>
  );
}
