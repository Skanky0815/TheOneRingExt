import { Box, Stack, Typography } from "@mui/material";
import ValueInput from "./ValueInput.tsx";
import useCharacterSheet from "../hook/useCharacterSheet.ts";

export default function RewardsBox() {
  const { character } = useCharacterSheet();

  return (
    <Box>
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: "center",
          justifyContent: "end",
          position: "relative",
          marginBottom: 2,
        }}
      >
        <Box>
          <Typography
            sx={{
              position: "absolute",
              left: "50%",
              transform: "translateX(-50%)",
            }}
            variant="h3"
          >
            belohnungen
          </Typography>
        </Box>
        <ValueInput
          label="tapferkeit"
          value={character?.sheet.valour ?? 1}
          disabled
        />
      </Stack>

      {character?.sheet.rewards?.map((reward, index) => (
        <Typography key={`${index}-reward-row`}>{reward}</Typography>
      ))}
    </Box>
  );
}
