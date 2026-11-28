import { Chip, Stack, Tooltip, Typography } from "@mui/material";
import { ErrorOutlined } from "@mui/icons-material";

export type CardRequirement = { label: string; met: boolean };

type CardCompletionMarkerProps = {
  requirements: CardRequirement[];
};

export function CardCompletionMarker({
  requirements,
}: CardCompletionMarkerProps) {
  const missing = requirements.filter((requirement) => !requirement.met);

  if (missing.length === 0) {
    return null;
  }

  return (
    <Tooltip
      title={
        <Stack spacing={0.5}>
          {missing.map((requirement) => (
            <Typography key={requirement.label} variant="caption">
              • {requirement.label}
            </Typography>
          ))}
        </Stack>
      }
    >
      <Chip
        size="small"
        color="secondary"
        icon={<ErrorOutlined />}
        label={`${missing.length} offen`}
        sx={{ position: "absolute", top: 8, right: 8, zIndex: 1 }}
      />
    </Tooltip>
  );
}
