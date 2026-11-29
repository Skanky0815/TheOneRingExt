import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";
import { useRef, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
  Pagination,
} from "@mui/material";
import { SelectionIllustration } from "../character-creation/components/SelectionIllustration";
import {
  filterPortraits,
  PORTRAIT_CALLINGS,
  PORTRAIT_CULTURES,
  type LibraryPortrait,
  type PortraitFilters,
} from "./library";

export const PORTRAITS_PER_PAGE = 12;

export function PortraitLibrary({
  culture = "",
  calling = "",
  busy,
  error,
  onClose,
  onApply,
}: {
  culture?: string;
  calling?: string;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onApply: (portrait: LibraryPortrait) => void;
}) {
  const [filters, setFilters] = useState<PortraitFilters>({
    culture,
    calling,
    gender: "",
  });
  const [selected, setSelected] = useState<LibraryPortrait | null>(null);
  const [page, setPage] = useState(1);
  const content = useRef<HTMLDivElement>(null);
  const change = (patch: Partial<PortraitFilters>) => {
    setFilters((previous) => ({ ...previous, ...patch }));
    setSelected(null);
    setPage(1);
  };
  const portraits = filterPortraits(filters);
  const visiblePortraits = portraits.slice(
    (page - 1) * PORTRAITS_PER_PAGE,
    page * PORTRAITS_PER_PAGE,
  );
  return (
    <Dialog
      open
      fullWidth
      maxWidth="md"
      onClose={busy ? undefined : onClose}
      aria-labelledby="portrait-library-title"
    >
      <DialogTitle
        id="portrait-library-title"
        component="h2"
        sx={(theme) => ({ ...theme.typography.h2, color: "#880000" })}
      >
        Porträt auswählen
      </DialogTitle>
      <DialogContent ref={content}>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography>
            Je Kultur und Geschlecht bleibt die Figur in allen Berufungen
            dieselbe. Kleidung und Ausrüstung zeigen ihre Berufung. Die
            KI-Illustrationen und Filter ändern keine Spielwerte.
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              select
              slotProps={{
                select: { displayEmpty: true },
                inputLabel: { shrink: true },
              }}
              fullWidth
              label="Kultur"
              value={filters.culture}
              disabled={busy}
              onChange={(event) => change({ culture: event.target.value })}
            >
              <MenuItem value="">Alle Kulturen</MenuItem>
              {[
                ...new Set([
                  ...PORTRAIT_CULTURES,
                  ...(culture ? [culture] : []),
                ]),
              ].map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              slotProps={{
                select: { displayEmpty: true },
                inputLabel: { shrink: true },
              }}
              fullWidth
              label="Berufung"
              value={filters.calling}
              disabled={busy}
              onChange={(event) => change({ calling: event.target.value })}
            >
              <MenuItem value="">Alle Berufungen</MenuItem>
              {[
                ...new Set([
                  ...PORTRAIT_CALLINGS,
                  ...(calling ? [calling] : []),
                ]),
              ].map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              slotProps={{
                select: { displayEmpty: true },
                inputLabel: { shrink: true },
              }}
              fullWidth
              label="Geschlecht"
              value={filters.gender}
              disabled={busy}
              onChange={(event) =>
                change({
                  gender: event.target.value as PortraitFilters["gender"],
                })
              }
            >
              <MenuItem value="">Alle Geschlechter</MenuItem>
              {["weiblich", "männlich", "divers"].map((gender) => (
                <MenuItem key={gender} value={gender}>
                  {gender}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
          {!portraits.length ? (
            <Alert severity="info">
              Für diese Kombination gibt es noch kein Porträt. Ändere die Filter
              oder lade über das Porträtmenü ein eigenes Bild hoch.
            </Alert>
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                  md: "repeat(3, minmax(0, 1fr))",
                },
                gap: 2,
              }}
            >
              {visiblePortraits.map((portrait) => (
                <Card
                  key={portrait.id}
                  variant="outlined"
                  sx={{
                    position: "relative",
                    borderColor:
                      selected?.id === portrait.id ? "#880000" : undefined,
                  }}
                >
                  <CardActionArea
                    disabled={busy}
                    aria-label={portrait.name}
                    aria-pressed={selected?.id === portrait.id}
                    onClick={() => setSelected(portrait)}
                  >
                    <SelectionIllustration
                      src={portrait.image}
                      alt={portrait.name}
                      fit="cover"
                      loading="eager"
                      aspectRatio="1 / 1"
                    />
                    {selected?.id === portrait.id && (
                      <Chip
                        label="Ausgewählt"
                        size="small"
                        sx={{
                          position: "absolute",
                          top: 8,
                          right: 8,
                          bgcolor: "#880000",
                          color: "white",
                        }}
                      />
                    )}
                    <CardContent>
                      <Typography variant="h3" sx={{ mb: 1 }}>
                        {portrait.name}
                      </Typography>
                      <Typography>
                        {portrait.culture} · {portrait.calling} ·{" "}
                        {portrait.gender}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              ))}
            </Box>
          )}
          {portraits.length > 0 && (
            <Typography role="status">
              {(page - 1) * PORTRAITS_PER_PAGE + 1}–
              {Math.min(page * PORTRAITS_PER_PAGE, portraits.length)} von{" "}
              {portraits.length} Porträts
            </Typography>
          )}
          {portraits.length > PORTRAITS_PER_PAGE && (
            <Pagination
              count={Math.ceil(portraits.length / PORTRAITS_PER_PAGE)}
              page={page}
              disabled={busy}
              size="small"
              siblingCount={0}
              onChange={(_, next) => {
                setPage(next);
                setSelected(null);
                content.current?.scrollTo({ top: 0 });
              }}
              sx={{ alignSelf: "center" }}
              getItemAriaLabel={(type, number) =>
                type === "page"
                  ? `Seite ${number}`
                  : type === "next"
                    ? "Nächste Seite"
                    : "Vorherige Seite"
              }
            />
          )}
          {busy && (
            <Typography role="status">Porträt wird gespeichert …</Typography>
          )}
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <Divider />
      <DialogActions>
        <Button startIcon={<CloseIcon />} disabled={busy} onClick={onClose}>
          Abbrechen
        </Button>
        <Button
          startIcon={<CheckIcon />}
          variant="contained"
          disabled={busy || !selected}
          onClick={() => selected && onApply(selected)}
        >
          Übernehmen
        </Button>
      </DialogActions>
    </Dialog>
  );
}
