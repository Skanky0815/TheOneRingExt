import { Box } from "@mui/material";
import type { ReactNode } from "react";

export function CreationCardGrid({
  children,
  label,
  maxColumns = 3,
}: {
  children: ReactNode;
  label?: string;
  maxColumns?: 2 | 3;
}) {
  return (
    <Box
      sx={{ containerType: "inline-size", minWidth: 0 }}
      role={label ? "group" : undefined}
      aria-label={label}
    >
      <Box
        data-testid="creation-card-grid"
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: "minmax(0, 1fr)",
          "@container (min-width: 600px)": {
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          },
          "@container (min-width: 780px)": {
            gridTemplateColumns: `repeat(${maxColumns}, minmax(0, 1fr))`,
          },
          "& > .MuiCard-root": {
            width: "100%",
            minWidth: 0,
            maxWidth: "none",
            height: "100%",
          },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
