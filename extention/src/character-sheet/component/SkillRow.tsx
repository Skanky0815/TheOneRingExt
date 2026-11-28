import SkillRollDialog from "./SkillRollDialog";
import { Button, Checkbox, Stack } from "@mui/material";
import useCharacterSheet from "../hook/useCharacterSheet.ts";
import Rating, { EmptyBox, FilledBox } from "../../component/Rating.tsx";
import { useState } from "react";
import type { Skill } from "../context/CharacterSheetContext.tsx";

interface SkillRowProps {
  skill: Skill;
  tn: number;
}

export default function SkillRow({ skill, tn }: SkillRowProps) {
  const { attributeCheck, character, defaultDiceProvider } = useCharacterSheet();
  const [open, setOpen] = useState(false);

  return (
    <>
      {open && character && (
        <SkillRollDialog
          key={`${character.id}:${skill.name}`}
          character={character}
          skill={skill}
          targetNumber={tn}
          initialProvider={defaultDiceProvider}
          onClose={() => setOpen(false)}
          onRoll={(plan, provider, rollTarget) =>
            attributeCheck({ plan, provider, rollTarget, label: skill.name }, plan.targetNumber)
          }
        />
      )}

      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: "center", justifyContent: "space-between" }}
      >
        <Checkbox
          size="small"
          icon={<EmptyBox />}
          checkedIcon={<FilledBox />}
          checked={skill.favorite}
          disabled={true}
          sx={{
            p: 0,
            color: "inherit",
            "&.Mui-checked": { color: "inherit" },
          }}
        />
        <Button
          variant="text"
          size="small"
          fullWidth
          sx={{ justifyContent: "left" }}
          onClick={() => setOpen(true)}
        >
          {skill.name}
        </Button>
        <Rating value={skill.value} readOnly />
        <Checkbox
          size="small"
          icon={<EmptyBox />}
          checkedIcon={<FilledBox />}
          disabled={true}
          checked={
            character?.sheet.items.find((item) => item.skill === skill.name) !==
            undefined
          }
          sx={{
            p: 0,
            color: "inherit",
            "&.Mui-checked": { color: "inherit" },
          }}
        />
      </Stack>
    </>
  );
}
