import { Box, Stack, Typography } from "@mui/material";
import Rating from "../../component/Rating.tsx";
import useCharacterSheet from "../hook/useCharacterSheet.ts";

export default function CombatBox() {
  const { character } = useCharacterSheet();
  return (
    <Box>
      <Typography sx={{ textAlign: "center" }} variant="h3">
        kampffähigkeiten
      </Typography>
      <Stack spacing={1}>
        {character?.sheet.combatCapabilities.map((capability) => (
          <Stack
            key={`${capability.name}-combat`}
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", justifyContent: "space-between" }}
          >
            <Typography variant="body1">{capability.name}</Typography>
            <Rating value={capability.value} readOnly />
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}
