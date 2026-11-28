import { Box, TextField, Typography } from "@mui/material";

type LabelPosition =
  | "top"
  | "bottom-left"
  | "bottom"
  | "top-right"
  | "bottom-right";
type Size = "normal" | "large";

const sizeConfig: Record<
  Size,
  {
    container: number;
    diamond: number;
    inputWidth: number;
    fontSize: string;
    inputFontSize: string;
    offset: number;
  }
> = {
  large: {
    container: 100,
    diamond: 58,
    inputWidth: 48,
    fontSize: "0.65rem",
    inputFontSize: "1.5rem",
    offset: 4,
  },
  normal: {
    container: 50,
    diamond: 29,
    inputWidth: 24,
    fontSize: "0.1rem",
    inputFontSize: "1rem",
    offset: 2,
  },
};

const labelPositionSx = (
  position: LabelPosition,
  offset: number,
  container: number,
  diamond: number,
): object => {
  // Halbe Diagonale des um 45° gedrehten Quadrats = Reichweite der Spitze ab Mitte
  const reach = (diamond * Math.SQRT2) / 2;
  const center = container / 2;
  // Höhe der Rauten-Spitze, gemessen vom oberen bzw. unteren Rand
  const tip = center - reach;
  // horizontaler Abstand zur Raute, damit das Label die Schräge nicht berührt
  const gap = offset * 8;
  switch (position) {
    // untere Label-Kante auf Höhe der unteren Spitze, nach links versetzt
    case "bottom-left":
      return { bottom: tip, right: `calc(50% + ${gap}px)` };
    // unter der unteren Spitze, mittig
    case "bottom":
      return {
        top: center + reach + 2,
        left: "50%",
        transform: "translateX(-50%)",
      };
    case "top":
      return {
        top: center - reach - 20,
        left: "50%",
        transform: "translateX(-50%)",
      };
    // untere Label-Kante auf Höhe der unteren Spitze, nach rechts versetzt
    case "bottom-right":
      return { bottom: tip, left: `calc(50% + ${gap}px)` };
    // obere Label-Kante auf Höhe der oberen Spitze, nach rechts versetzt
    case "top-right":
      return { top: tip, left: `calc(50% + ${gap}px)` };
  }
};

interface ValueInputProps {
  label?: string | undefined;
  value: number;
  size?: Size;
  labelPosition?: LabelPosition;
  disabled?: boolean;
  onAction?: (value: number) => void;
  onValueChange?: (value: number) => void;
  /** Rohtext für Formulare: leere oder ungültige Eingaben nicht vorschnell umwandeln. */
  inputValue?: string;
  onInputValueChange?: (value: string) => void;
  inputLabel?: string;
  error?: boolean;
  min?: number;
  max?: number;
}

export default function ValueInput({
  label,
  value,
  size = "normal",
  disabled = false,
  onAction,
  onValueChange,
  labelPosition = "bottom",
  inputValue,
  onInputValueChange,
  inputLabel,
  error = false,
  min,
  max,
}: ValueInputProps) {
  const { container, diamond, inputWidth, fontSize, inputFontSize, offset } =
    sizeConfig[size];

  return (
    <Box
      sx={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: container,
        height: container,
      }}
    >
      <Box
        sx={{
          position: "absolute",
          width: diamond,
          height: diamond,
          border: "1px solid",
          borderColor: error ? "error.main" : "#880000",
          transform: "rotate(45deg)",
          pointerEvents: "none",
        }}
      />
      <TextField
        type="number"
        variant="standard"
        value={inputValue ?? value}
        disabled={disabled}
        error={error}
        onChange={(e) =>
          onInputValueChange
            ? onInputValueChange(e.target.value)
            : onValueChange?.(parseInt(e.target.value))
        }
        slotProps={{
          input: { disableUnderline: true },
          htmlInput: { "aria-label": inputLabel ?? label, min, max, step: 1 },
        }}
        sx={{
          width: inputWidth,
          "& .MuiInputLabel-root": { display: "none" },
          "& input": { textAlign: "center", fontSize: inputFontSize },
          "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button":
            {
              WebkitAppearance: "none",
              margin: 0,
            },
          "& input[type=number]": { MozAppearance: "textfield" },
        }}
      />
      {label && (
        <Typography
          variant="caption"
          component={onAction ? "button" : "span"}
          {...(onAction ? { type: "button" } : {})}
          sx={{
            position: "absolute",
            fontSize,
            color: "text.secondary",
            whiteSpace: "nowrap",
            // Button so stylen, dass nur Text sichtbar ist
            background: "none",
            border: "none",
            padding: 0,
            margin: 0,
            font: "inherit",
            ...labelPositionSx(labelPosition, offset, container, diamond),
            ...(onAction
              ? {
                  cursor: "pointer",
                  "&:hover": { textDecoration: "underline" },
                }
              : {}),
          }}
          {...(onAction ? { onClick: () => onAction(value) } : {})}
        >
          {label}
        </Typography>
      )}
    </Box>
  );
}
