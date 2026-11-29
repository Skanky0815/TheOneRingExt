import CloseIcon from "@mui/icons-material/Close";
import PublicOutlined from "@mui/icons-material/PublicOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
import Star from "@mui/icons-material/Star";
import StarBorder from "@mui/icons-material/StarBorder";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  FormControl,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useRef, useState } from "react";
import type { Character, Skill } from "../context/CharacterSheetContext";
import type { RollVisibility } from "../roll/rollProviders";
import {
  buildSkillRollPlan,
  defaultRollSelection,
  inspirationSources,
  isShadowIllFavoured,
  magicalSuccessSource,
  magicalSuccessProblem,
  type SkillRollPlan,
} from "../roll/rollPlan";

export default function SkillRollDialog({
  character,
  skill,
  targetNumber,
  onClose,
  onRoll,
}: {
  character: Character;
  skill: Skill;
  targetNumber: number;
  onClose: () => void;
  onRoll: (plan: SkillRollPlan, visibility: RollVisibility) => Promise<void>;
}) {
  const [selection, setSelection] = useState(() =>
    defaultRollSelection(skill, character),
  );
  const [adjustment, setAdjustment] = useState("0");
  const [pendingVisibility, setPendingVisibility] =
    useState<RollVisibility | null>(null);
  const pending = pendingVisibility !== null;
  const [failure, setFailure] = useState<string | null>(null);
  const locked = useRef(false);
  const inspirations = inspirationSources(character);
  const magicSource = magicalSuccessSource(character);
  const magicProblem = magicalSuccessProblem(character);
  const hasItem = character.sheet.items.some(
    (item) => item.skill === skill.name,
  );
  let plan: SkillRollPlan | undefined;
  let invalid: string | null = null;
  try {
    if (!adjustment.trim())
      throw new Error(
        "Bitte eine ganze Zahl für die situativen Würfel eingeben.",
      );
    plan = buildSkillRollPlan(character, skill, targetNumber, {
      ...selection,
      adjustment: Number(adjustment),
    });
  } catch (error) {
    invalid = error instanceof Error ? error.message : "Ungültige Auswahl.";
  }
  const roll = async (visibility: RollVisibility) => {
    if (locked.current || !plan) return;
    locked.current = true;
    setPendingVisibility(visibility);
    setFailure(null);
    try {
      await onRoll(plan, visibility);
      onClose();
    } catch (error) {
      setFailure(
        error instanceof Error
          ? error.message
          : "Die Probe ist fehlgeschlagen.",
      );
    } finally {
      locked.current = false;
      setPendingVisibility(null);
    }
  };
  return (
    <Dialog
      open
      fullWidth
      maxWidth="sm"
      onClose={() => {
        if (!pending) onClose();
      }}
      aria-labelledby="skill-roll-title"
    >
      <DialogTitle
        id="skill-roll-title"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 0.5,
          }}
        >
          <Typography component="span" variant="h3" sx={{ mb: 0 }}>
            Probe: {skill.name}
          </Typography>
          {plan && (
            <Typography component="span" variant="body2" aria-live="polite">
              {plan.magical
                ? `Magischer Erfolg · ${plan.successDice}W6 · ${plan.hopeCost} Hoffnung`
                : `${plan.featDice.count}W12 + ${plan.successDice}W6`}
            </Typography>
          )}
        </Box>
        <Box
          role="img"
          aria-label={`Schwellenwert ${targetNumber}`}
          sx={{
            flexShrink: 0,
            width: 50,
            height: 50,
            position: "relative",
            display: "grid",
            placeItems: "center",
            "&::before": {
              content: '""',
              position: "absolute",
              width: 32,
              height: 32,
              border: "1px solid #880000",
              transform: "rotate(45deg)",
            },
          }}
        >
          <Typography component="span" aria-hidden="true">
            {targetNumber}
          </Typography>
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <FormControl disabled={pending || Boolean(selection.magical)}>
            <FormLabel id="roll-mode-label">Würfelmodus</FormLabel>
            <RadioGroup
              row
              aria-labelledby="roll-mode-label"
              value={selection.mode}
              onChange={(event) =>
                setSelection((previous) => ({
                  ...previous,
                  mode: event.target.value as typeof previous.mode,
                }))
              }
              sx={{
                gap: 1,
                "& .MuiFormControlLabel-root": { m: 0 },
                "& .MuiRadio-root": { p: 0.5 },
              }}
            >
              <FormControlLabel
                value="normal"
                control={<Radio size="small" />}
                label="Normal"
              />
              <FormControlLabel
                value="favoured"
                control={<Radio size="small" />}
                label="Bevorzugt"
              />
              <FormControlLabel
                value="illFavoured"
                control={<Radio size="small" />}
                label="Benachteiligt"
              />
            </RadioGroup>
          </FormControl>
          {magicSource && (
            <Stack spacing={0.5}>
              <FormControlLabel
                label={`Magischen Erfolg verwenden (${magicSource}, 1 Hoffnung)`}
                control={
                  <Checkbox
                    checked={Boolean(selection.magical)}
                    disabled={
                      pending || (!selection.magical && Boolean(magicProblem))
                    }
                    onChange={(event) =>
                      setSelection((previous) => ({
                        ...previous,
                        magical: event.target.checked,
                      }))
                    }
                  />
                }
              />
              {magicProblem && (
                <Typography variant="body2">{magicProblem}</Typography>
              )}
              {selection.magical && (
                <Typography variant="body2">
                  Die Probe gelingt automatisch. Nur die Erfolgswürfel bestimmen
                  den Erfolgsgrad; der Hoffnungsbonus kostet bei Bedarf einen
                  weiteren Punkt.
                </Typography>
              )}
            </Stack>
          )}
          {!selection.magical && isShadowIllFavoured(character) && (
            <Alert severity="warning">
              Schatten erreicht die maximale Hoffnung: Alle Würfe sind
              benachteiligt. Eine Bevorzugung hebt diese Benachteiligung auf.
              Für diese Probe gilt:{" "}
              {plan?.mode === "normal" ? "Normal" : "Benachteiligt"}.
            </Alert>
          )}
          <Stack
            spacing={0.5}
            sx={{
              "& .MuiFormControlLabel-root": { m: 0 },
              "& .MuiCheckbox-root": { p: 0.5, mr: 0.5 },
            }}
          >
            <FormControlLabel
              label="Passenden Gegenstand verwenden (+1W6, außerhalb des Kampfes)"
              control={
                <Checkbox
                  checked={selection.item && hasItem}
                  disabled={pending || !hasItem}
                  onChange={(event) =>
                    setSelection((previous) => ({
                      ...previous,
                      item: event.target.checked,
                    }))
                  }
                />
              }
            />
            {!hasItem && (
              <Typography variant="body2">
                Kein passender Gegenstand im Inventar.
              </Typography>
            )}
            <Stack direction="row" sx={{ alignItems: "center" }}>
              <FormControlLabel
                label="1 Punkt Hoffnung einsetzen"
                control={
                  <Checkbox
                    checked={selection.hope}
                    disabled={
                      pending ||
                      (!selection.hope &&
                        character.sheet.currentStats.hope <
                          (selection.magical ? 2 : 1))
                    }
                    onChange={(event) =>
                      setSelection((previous) => ({
                        ...previous,
                        hope: event.target.checked,
                        inspired: event.target.checked && previous.inspired,
                      }))
                    }
                  />
                }
              />
              <Tooltip
                title={`Inspiration durch ein passendes Merkmal oder einen zutreffenden Volksbonus: 1 Hoffnung gibt +2W6 statt +1W6. Im Heldenbogen: ${inspirations.map((source) => source.label).join(", ") || "keine Angaben"}.`}
              >
                <span>
                  <IconButton
                    size="small"
                    aria-label="Inspiration verwenden"
                    aria-pressed={selection.inspired}
                    disabled={pending || !selection.hope}
                    color={selection.inspired ? "primary" : "default"}
                    onClick={() =>
                      setSelection((previous) => ({
                        ...previous,
                        inspired: !previous.inspired,
                      }))
                    }
                  >
                    {selection.inspired ? (
                      <Star fontSize="small" />
                    ) : (
                      <StarBorder fontSize="small" />
                    )}
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip
                title={`Verfügbare Hoffnung: ${character.sheet.currentStats.hope}. Einmalig +1W6; mit Inspiration stattdessen +2W6.`}
              >
                <IconButton size="small" aria-label="Information zu Hoffnung">
                  <InfoOutlined fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
            <Stack direction="row" sx={{ alignItems: "center" }}>
              <FormControlLabel
                label="Unterstützung zugesagt (+1W6)"
                control={
                  <Checkbox
                    checked={selection.support}
                    disabled={pending}
                    onChange={(event) =>
                      setSelection((previous) => ({
                        ...previous,
                        support: event.target.checked,
                      }))
                    }
                  />
                }
              />
              <Tooltip title="Genau ein Helfer mit mindestens einem Punkt in einer passenden Fertigkeit. Die Spielleitung entscheidet, ob sie geeignet ist; es darf eine andere Fertigkeit sein. Der Helfer zahlt 1 Hoffnung und trägt die Kosten in seinem eigenen Bogen ein.">
                <IconButton
                  size="small"
                  aria-label="Information zu Unterstützung"
                >
                  <InfoOutlined fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>
          <Stack spacing={0.5}>
            <TextField
              label="Zusatz-/Abzugswürfel"
              size="small"
              sx={{ width: 220, maxWidth: "100%" }}
              type="number"
              value={adjustment}
              disabled={pending}
              onChange={(event) => setAdjustment(event.target.value)}
              slotProps={{
                htmlInput: {
                  step: 1,
                  "aria-describedby": "roll-adjustment-hint",
                },
              }}
            />
            <Typography id="roll-adjustment-hint" variant="body2">
              Weitere Einflüsse; gewählte Boni nicht erneut zählen.
            </Typography>
          </Stack>
          {invalid && !pending && <Alert severity="info">{invalid}</Alert>}
          {failure && <Alert severity="error">{failure}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions
        sx={{
          flexWrap: "wrap",
          gap: 1,
          p: 2,
          "& > :not(style) ~ :not(style)": { ml: 0 },
        }}
      >
        <Button startIcon={<CloseIcon />} onClick={onClose} disabled={pending}>
          Abbrechen
        </Button>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Tooltip title="Nur du siehst den Wurf und das Ergebnis.">
            <span>
              <Button
                size="small"
                aria-label="Privat würfeln"
                onClick={() => void roll("self")}
                disabled={pending || !plan}
                loading={pendingVisibility === "self"}
                startIcon={<LockOutlined />}
                variant="outlined"
              >
                Privat
              </Button>
            </span>
          </Tooltip>
          <Tooltip title="Alle im Raum sehen den Wurf und das Ergebnis.">
            <span>
              <Button
                size="small"
                aria-label="Öffentlich würfeln"
                onClick={() => void roll("everyone")}
                disabled={pending || !plan}
                loading={pendingVisibility === "everyone"}
                startIcon={<PublicOutlined />}
                variant="contained"
              >
                Öffentlich
              </Button>
            </span>
          </Tooltip>
        </Box>
      </DialogActions>
    </Dialog>
  );
}
