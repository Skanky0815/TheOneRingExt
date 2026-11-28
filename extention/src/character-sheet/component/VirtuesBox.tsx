import { Box, Stack, Typography } from "@mui/material";
import ValueInput from "./ValueInput.tsx";

export default function VirtuesBox() {
  return (
    <Box>
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: "center",
          justifyContent: "end",
          position: "relative",
        }}
      >
        <Typography
          variant="h3"
          sx={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
          }}
        >
          vorteile
        </Typography>
        <Box sx={{ justifySelf: "end" }}>
          <ValueInput label="weißheit" value={12} />
        </Box>
      </Stack>
    </Box>
  );
}
