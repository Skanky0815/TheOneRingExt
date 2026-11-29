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
import { ExpandMore } from "@mui/icons-material";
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

export function DetailSection({
  title,
  required = false,
  initiallyOpen = false,
  children,
}: {
  title: string;
  required?: boolean;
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
    >
      <AccordionSummary
        expandIcon={<ExpandMore />}
        id={`${id}-title`}
        aria-controls={`${id}-content`}
      >
        <Typography component="span">
          {title}
          {required && (
            <Typography
              component="span"
              color="error.main"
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
  const [expanded, setExpanded] = useState<string | null | undefined>(
    undefined,
  );
  const content = (
    <>
      <DialogTitle id={id} variant="h2">
        {title}
      </DialogTitle>
      <DialogContent dividers>
        <Typography variant="body2" sx={{ mb: 2 }}>
          Mit * markierte Bereiche erfordern eine Auswahl.
        </Typography>
        <SectionContext.Provider value={{ expanded, setExpanded }}>
          {children}
        </SectionContext.Provider>
      </DialogContent>
      <DialogActions>
        {onCancel && <Button onClick={onCancel}>Abbrechen</Button>}
        <Button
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
