import { useStandalone } from "../../context/StandaloneContext";
import { getAttributeTargetNumber } from "../helper/attributeCheck.ts";
import { Box, Stack, Typography } from "@mui/material";
import ValueInput from "./ValueInput.tsx";

interface AttributeProps {
  title: string;
  targetNumber?: number;
  value: number;
  derivedValue: number;
  derivedValueLabel: string;
  onValueChange?: (value: number) => void;
}

export default function Attribute({
  title,
  targetNumber,
  value,
  derivedValue,
  derivedValueLabel,
  onValueChange,
}: AttributeProps) {
  const standalone = useStandalone();
  return (
    <Box sx={{ textAlign: "center" }}>
      <Typography variant="h2">{title}</Typography>

      <Stack direction="row" spacing={-4} sx={{ justifyContent: "center" }}>
        <ValueInput
          label={"sw"}
          labelPosition="bottom-left"
          value={targetNumber ?? getAttributeTargetNumber(value)}
          disabled
          size="large"
        />
        <Stack direction="column">
          <ValueInput
            label={"wert"}
            labelPosition="top-right"
            value={value}
            onValueChange={onValueChange}
            disabled={standalone}
          />
          <ValueInput
            label={derivedValueLabel}
            labelPosition="bottom-right"
            value={derivedValue}
            disabled
          />
        </Stack>
      </Stack>
    </Box>
  );
}
