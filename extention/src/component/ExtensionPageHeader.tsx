import type { ReactNode } from "react";
import Close from "@mui/icons-material/Close";
import {
  Alert,
  Box,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import OBR from "@owlbear-rodeo/sdk";
import { useStandalone } from "../context/StandaloneContext";
import { confirmDiscardChanges } from "../hook/useUnsavedChanges";

export function ExtensionCloseButton({
  label = "Erweiterung schließen",
  onClose,
}: {
  label?: string;
  onClose?: () => void | Promise<void>;
}) {
  const standalone = useStandalone();
  const close = useMutation({
    mutationFn: async () => {
      if (onClose) await onClose();
      else if (confirmDiscardChanges()) await OBR.action.close();
    },
  });
  if (standalone) return null;
  return (
    <Stack sx={{ flexShrink: 0 }}>
      <Tooltip title={label}>
        <span>
          <IconButton
            aria-label={label}
            disabled={(!onClose && !OBR.isReady) || close.isPending}
            onClick={() => close.mutate()}
          >
            <Close />
          </IconButton>
        </span>
      </Tooltip>
      {close.error && (
        <Alert severity="error" onClose={() => close.reset()}>
          {close.error.message}
        </Alert>
      )}
    </Stack>
  );
}

export function ExtensionPageHeader({
  title,
  actions,
  closeLabel,
  onClose,
}: {
  title: ReactNode;
  actions?: ReactNode;
  closeLabel?: string;
  onClose?: () => void | Promise<void>;
}) {
  return (
    <Stack
      direction="row"
      spacing={1}
      sx={{ alignItems: "center", minWidth: 0 }}
    >
      <Typography
        variant="h1"
        sx={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}
      >
        {title}
      </Typography>
      {actions && <Box sx={{ minWidth: 0 }}>{actions}</Box>}
      <ExtensionCloseButton label={closeLabel} onClose={onClose} />
    </Stack>
  );
}
