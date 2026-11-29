import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
  Card,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import ExpandMore from "@mui/icons-material/ExpandMore";
import { alpha } from "@mui/material/styles";
import {
  createContext,
  useContext,
  useId,
  useState,
  type ReactNode,
} from "react";

const SectionContext = createContext<{
  expanded: string | null | undefined;
  setExpanded: (id: string | null) => void;
} | null>(null);

export function DetailSections({ children }: { children: ReactNode }) {
  const [expanded, setExpanded] = useState<string | null | undefined>(
    undefined,
  );
  return (
    <SectionContext.Provider value={{ expanded, setExpanded }}>
      {children}
    </SectionContext.Provider>
  );
}

export function DetailSection({
  title,
  required = false,
  complete = false,
  initiallyOpen = false,
  children,
}: {
  title: string;
  required?: boolean;
  complete?: boolean;
  initiallyOpen?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const sections = useContext(SectionContext);
  return (
    <Accordion
      defaultExpanded={initiallyOpen}
      expanded={
        sections
          ? sections.expanded === undefined
            ? initiallyOpen
            : sections.expanded === id
          : undefined
      }
      onChange={(_, expanded) => sections?.setExpanded(expanded ? id : null)}
      disableGutters
      square
      elevation={0}
    >
      <AccordionSummary
        expandIcon={<ExpandMore sx={{ color: "inherit" }} />}
        id={`${id}-title`}
        aria-controls={`${id}-content`}
        sx={
          required
            ? (theme) => {
                const color = complete
                  ? theme.palette.primary.main
                  : theme.palette.secondary.main;
                return {
                  color,
                  bgcolor: alpha(color, 0.08),
                  borderLeft: `3px solid ${color}`,
                  "& .MuiAccordionSummary-expandIconWrapper": {
                    color: "inherit",
                  },
                };
              }
            : undefined
        }
      >
        <Typography component="span">
          {title}
          {required && (
            <Typography
              component="span"
              color="inherit"
              aria-label="Pflichtbereich"
            >
              {" "}
              *
            </Typography>
          )}
        </Typography>
      </AccordionSummary>
      <AccordionDetails id={`${id}-content`}>{children}</AccordionDetails>
    </Accordion>
  );
}

export function CreationDetails({
  title,
  open,
  onCancel,
  complete,
  onConfirm,
  children,
}: {
  title: string;
  open?: boolean;
  onCancel?: () => void;
  complete: boolean;
  onConfirm: () => void;
  children: ReactNode;
}) {
  const id = useId();
  const content = (
    <>
      <DialogTitle id={id} variant="h2">
        {title}
      </DialogTitle>
      <DialogContent dividers sx={{ px: 0 }}>
        <Typography variant="body2" sx={{ mb: 2, px: 3 }}>
          Mit * markierte Bereiche erfordern eine Auswahl.
        </Typography>
        <DetailSections>{children}</DetailSections>
      </DialogContent>
      <DialogActions>
        {onCancel && (
          <Button startIcon={<CloseIcon />} onClick={onCancel}>
            Abbrechen
          </Button>
        )}
        <Button
          startIcon={<CheckIcon />}
          variant="contained"
          disabled={!complete}
          aria-label={`${title} übernehmen`}
          onClick={onConfirm}
        >
          Übernehmen
        </Button>
      </DialogActions>
    </>
  );
  return open === undefined ? (
    <Card sx={{ width: 560, maxWidth: "100%" }}>{content}</Card>
  ) : (
    <Dialog
      open={open}
      onClose={onCancel}
      fullWidth
      maxWidth="sm"
      aria-labelledby={id}
    >
      {content}
    </Dialog>
  );
}
