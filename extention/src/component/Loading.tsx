import { Box, Stack, Typography } from "@mui/material";
import reactLogo from "../assets/icon.svg";

export default function Loading() {
  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Stack spacing={2}>
        <img src={reactLogo} width={200} height={200} alt="The Ring Logo" />
        <Typography variant="h1">Loading...</Typography>
      </Stack>
    </Box>
  );
}
