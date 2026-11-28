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
  const { attributeCheck, character } = useCharacterSheet();
  const [loading, setLoading] = useState(false);

  const hasItem =
    character?.sheet.items.find((item) => item.skill === skill.name) !==
    undefined;

  function handleOnClick() {
    setLoading(true);

    let diceNotation = "1d12";
    if (skill.favorite) {
      diceNotation = "2d12kh1";
    }

    let dices = 0;
    if (skill.value > 0) {
      dices += skill.value;
    }

    if (hasItem) {
      dices += 1;
    }

    if (dices > 0) {
      diceNotation += `+${dices}d6`;
    }

    attributeCheck(
      {
        diceNotation,
        label: skill.name,
      },
      tn,
    ).then(() => {
      setLoading(false);
    });
  }

  return (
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
        loading={loading}
        fullWidth
        sx={{ justifyContent: "left" }}
        onClick={() => handleOnClick()}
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
  );
}
