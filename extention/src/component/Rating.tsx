import { Box, Rating as MUIRating } from "@mui/material";

const boxSize = 14;

export function FilledBox() {
  return (
    <Box
      sx={{
        width: boxSize,
        height: boxSize,
        backgroundColor: "currentColor",
        border: "1px solid currentColor",
        boxSizing: "border-box",
      }}
    />
  );
}

export function EmptyBox() {
  return (
    <Box
      sx={{
        width: boxSize,
        height: boxSize,
        backgroundColor: "transparent",
        border: "1px solid currentColor",
        boxSizing: "border-box",
      }}
    />
  );
}

// Gefülltes, aber gesperrtes Kästchen für Start-/Basiswerte (z. B. aus der Kultur).
export function LockedBox() {
  return (
    <Box
      sx={{
        width: boxSize,
        height: boxSize,
        backgroundColor: (theme) => theme.palette.action.disabled,
        border: "1px solid",
        borderColor: (theme) => theme.palette.action.disabled,
        boxSizing: "border-box",
      }}
    />
  );
}

interface RatingProps {
  value: number;
  max?: number;
  /** Start-/Basiswert, der gesperrt und ausgegraut dargestellt wird. */
  baseValue?: number;
  readOnly?: boolean;
  onChange?: (value: number) => void;
  onChangeActive?: (value: number) => void;
}

export default function Rating({
  value,
  max = 6,
  baseValue = 0,
  readOnly = false,
  onChange,
  onChangeActive,
}: RatingProps) {
  // Sobald Basiswerte gesperrt werden sollen, rendern wir die Kästchen selbst,
  // damit wir einzelne (gesperrte) Kästchen ausgrauen können.
  if (!readOnly && baseValue > 0) {
    return (
      <Box
        sx={{ display: "inline-flex", gap: 0.5, color: "inherit" }}
        onMouseLeave={() => onChangeActive?.(0)}
      >
        {Array.from({ length: max }, (_, index) => {
          const boxValue = index + 1;
          const isLocked = boxValue <= baseValue;
          const isFilled = boxValue <= value;

          const handleClick = () => {
            if (isLocked || !onChange) {
              return;
            }
            // Klick auf das aktuell höchste Kästchen senkt um eins (mind. Basiswert).
            const next = boxValue === value ? boxValue - 1 : boxValue;
            onChange(Math.max(next, baseValue));
          };

          return (
            <Box
              key={boxValue}
              onClick={handleClick}
              onMouseEnter={() => onChangeActive?.(boxValue)}
              sx={{
                display: "inline-flex",
                cursor: !isLocked && onChange ? "pointer" : "default",
              }}
            >
              {isLocked ? (
                <LockedBox />
              ) : isFilled ? (
                <FilledBox />
              ) : (
                <EmptyBox />
              )}
            </Box>
          );
        })}
      </Box>
    );
  }

  return (
    <MUIRating
      value={value}
      size="small"
      max={max}
      readOnly={readOnly}
      icon={<FilledBox />}
      emptyIcon={<EmptyBox />}
      onChange={(_, value) => {
        if (onChange) {
          onChange(value || 0);
        }
      }}
      onChangeActive={(_, value) => {
        if (onChangeActive) {
          onChangeActive(value || 0);
        }
      }}
      sx={{
        color: "inherit",
        gap: 0.5,
        "& .MuiRating-iconEmpty": { color: "inherit" },
      }}
    />
  );
}
