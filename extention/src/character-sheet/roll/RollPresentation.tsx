import CloseIcon from "@mui/icons-material/Close";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Switch,
  Typography,
  useMediaQuery,
} from "@mui/material";
import OBR from "@owlbear-rodeo/sdk";
import usePlayerScope from "../../hook/usePlayerScope";
import { describeRoll, evaluateRoll } from "./evaluateRoll";
import NativeDie from "./NativeDie";
import { presentOnBoard } from "./boardPresentation";
import { RollPresentationContext } from "./useRollPresentation";
import {
  RollInbox,
  TOR_ROLL_CHANNEL,
  type PresentedRoll,
} from "./rollProtocol";

export function RollPresentationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { roomId } = usePlayerScope();
  const inbox = useRef(new RollInbox());
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), [roomId]);
  const [display, setDisplay] = useState<{
    roll: PresentedRoll;
    warning: string | null;
  } | null>(null);
  const present = useCallback(
    (roll: PresentedRoll) => {
      if (roll.roomId !== roomId || !inbox.current.remember(roll)) return;
      pending.current?.abort();
      if (roll.provider === "native" && OBR.isAvailable) {
        setDisplay(null);
        const controller = new AbortController();
        pending.current = controller;
        void presentOnBoard(roll, controller.signal)
          .then(() => {
            if (controller.signal.aborted) return;
            void OBR.action.close().catch(() => {});
          })
          .catch(() => {
            if (!controller.signal.aborted)
              setDisplay({
                roll,
                warning:
                  "Die Spielfeldanzeige konnte nicht geöffnet werden. Das Ergebnis wird hier angezeigt; bitte nicht erneut würfeln.",
              });
          });
      } else setDisplay({ roll, warning: null });
      if (roll.visibility === "everyone") {
        const reportFailure = () => {
          if (roll.provider === "native" && OBR.isAvailable)
            void OBR.notification.show(
              "Das Ergebnis konnte nicht mit der Gruppe geteilt werden. Bitte nicht erneut würfeln.",
              "WARNING",
            );
          setDisplay((previous) =>
            previous?.roll.rollId === roll.rollId
              ? {
                  ...previous,
                  warning:
                    "Das Ergebnis ist gültig, konnte aber nicht mit der Gruppe geteilt werden. Bitte nicht erneut würfeln.",
                }
              : previous,
          );
        };
        try {
          void Promise.resolve(
            OBR.broadcast.sendMessage(TOR_ROLL_CHANNEL, roll, {
              destination: "REMOTE",
            }),
          ).catch(reportFailure);
        } catch {
          reportFailure();
        }
      }
    },
    [roomId],
  );
  useEffect(() => {
    let active = true,
      unsubscribe: (() => void) | undefined;
    const subscribe = () => {
      if (!active) return;
      unsubscribe = OBR.broadcast.onMessage(TOR_ROLL_CHANNEL, ({ data }) => {
        const roll = inbox.current.receive(data, roomId);
        if (roll && !(roll.provider === "native" && OBR.isAvailable))
          setDisplay({ roll, warning: null });
      });
    };
    if (OBR.isReady) subscribe();
    else OBR.onReady(subscribe);
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [roomId]);
  return (
    <RollPresentationContext.Provider value={present}>
      {children}
      {display && display.roll.roomId === roomId && (
        <RollResultDialog
          key={display.roll.rollId}
          roll={display.roll}
          warning={display.warning}
          onClose={() => setDisplay(null)}
        />
      )}
    </RollPresentationContext.Provider>
  );
}

export function RollResultDialog({
  roll,
  warning = null,
  onClose,
}: {
  roll: PresentedRoll;
  warning?: string | null;
  onClose: () => void;
}) {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [animation, setAnimation] = useState(true);
  const result = evaluateRoll(roll.plan, roll.dice);
  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="tor-roll-result-title"
    >
      <DialogTitle id="tor-roll-result-title">
        {roll.playerName}: {roll.label}
        {roll.visibility === "self" ? " · privat" : ""}
      </DialogTitle>
      <DialogContent dividers>
        <Typography role="status" sx={{ mb: 2 }}>
          {describeRoll(roll.label, result)}
        </Typography>
        {roll.dice.featDice.length > 0 && (
          <Typography variant="h4">Heldenwürfel</Typography>
        )}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: roll.dice.featDice.length
              ? `repeat(${roll.dice.featDice.length}, minmax(0, 160px))`
              : undefined,
            justifyContent: "center",
            gap: 1,
            mb: 2,
          }}
        >
          {roll.dice.featDice.map((value, i) => (
            <NativeDie
              key={i}
              kind="d12"
              value={value}
              animate={animation && !reducedMotion}
              discarded={result.chosenFeatIndex !== i}
            />
          ))}
        </Box>
        {roll.dice.successDice.length > 0 && (
          <>
            <Typography variant="h4">Erfolgswürfel</Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(85px, 1fr))",
                gap: 1,
              }}
            >
              {roll.dice.successDice.map((value, i) => (
                <NativeDie
                  key={i}
                  kind="d6"
                  value={value}
                  animate={animation && !reducedMotion}
                  ignored={roll.plan.conditions.weary && value <= 3}
                />
              ))}
            </Box>
          </>
        )}
        <Typography variant="body2" sx={{ mt: 2 }}>
          {roll.plan.magical
            ? "✦ = Erfolgszeichen (6) · Kein Heldenwürfel bei magischem Erfolg"
            : "ᚷ = Gandalf · Auge = 0 · ✦ = Erfolgszeichen (6)"}
        </Typography>
        <FormControlLabel
          label="Würfel animieren"
          control={
            <Switch
              checked={animation && !reducedMotion}
              disabled={reducedMotion}
              onChange={(_, checked) => setAnimation(checked)}
            />
          }
        />
        {warning && <Alert severity="warning">{warning}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button startIcon={<CloseIcon />} onClick={onClose}>
          Schließen
        </Button>
      </DialogActions>
    </Dialog>
  );
}
