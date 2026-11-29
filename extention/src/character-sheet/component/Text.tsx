import { Box, Typography } from "@mui/material";

interface TextProps {
  label: string;
  content: string;
  lablePosition?: "left" | "right";
}

export const Text = ({ label, content, lablePosition = "left" }: TextProps) => (
  <Box sx={{ flex: 1, minWidth: 0 }}>
    <Box
      sx={{
        borderBottom: "solid 1px #2e2424",
        minHeight: 24,
        overflowWrap: "anywhere",
      }}
    >
      {content}
    </Box>
    <Typography variant="body2" sx={{ textAlign: lablePosition }}>
      {label}
    </Typography>
  </Box>
);
