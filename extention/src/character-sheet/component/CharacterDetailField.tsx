import CloseIcon from "@mui/icons-material/Close";
import { useId, useState } from "react";
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { SelectionIllustration } from "../../character-creation/components/SelectionIllustration";
import { findSheetDetail, type SheetDetailKind } from "../helper/sheetDetails";

export function CharacterDetailField({
  kind,
  value,
  labelPosition = "left",
}: {
  kind: SheetDetailKind;
  value: string;
  labelPosition?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const descriptionId = useId();
  const label = {
    culture: "Heldenhafte Kultur",
    patron: "Gönner",
    calling: "Berufung",
    shadowPath: "Schattenpfad",
  }[kind];
  const detail = findSheetDetail(kind, value);
  const close = () => setOpen(false);
  return (
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <ButtonBase
        aria-label={`${label}: ${value.trim() || "Nicht angegeben"} – Details anzeigen`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        sx={{
          display: "block",
          width: "100%",
          minHeight: 24,
          borderBottom: "solid 1px #2e2424",
          textAlign: "left",
          textDecoration: "underline",
          textUnderlineOffset: "3px",
          overflowWrap: "anywhere",
          "&:hover": { color: "primary.main" },
          "&.Mui-focusVisible": {
            outline: "2px solid",
            outlineColor: "primary.main",
            outlineOffset: 2,
          },
        }}
      >
        {value.trim() || "Nicht angegeben"}
      </ButtonBase>
      <Typography variant="body2" sx={{ textAlign: labelPosition }}>
        {label}
      </Typography>
      <Dialog
        open={open}
        onClose={close}
        fullWidth
        maxWidth="xs"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        slotProps={{
          paper: {
            sx: { m: 2, width: "calc(100% - 32px)", overflowWrap: "anywhere" },
          },
        }}
      >
        <DialogTitle id={titleId} variant="h3" sx={{ px: 2, py: 1.5, mb: 0 }}>
          {detail?.name ?? (value.trim() || label)}
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          {detail ? (
            <>
              {kind !== "shadowPath" && (
                <SelectionIllustration
                  src={detail.image ?? undefined}
                  alt={detail.imageAlt}
                />
              )}
              <Typography
                id={descriptionId}
                variant="body2"
                sx={{ p: 2, whiteSpace: "pre-line" }}
              >
                {detail.description}
              </Typography>
            </>
          ) : (
            <Alert id={descriptionId} severity="info" sx={{ m: 2 }}>
              {value.trim()
                ? kind === "shadowPath"
                  ? "Für diesen Schattenpfad ist noch keine Beschreibung hinterlegt."
                  : "Für diesen gespeicherten Eintrag sind noch kein Bild und keine Beschreibung hinterlegt."
                : "Für diesen Helden ist hier noch kein Eintrag angegeben."}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button startIcon={<CloseIcon />} size="small" onClick={close}>
            Schließen
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
