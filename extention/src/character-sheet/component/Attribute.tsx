import { getAttributeTargetNumber } from "../helper/attributeCheck.ts";
import { Box, Stack, Typography } from "@mui/material";
import ValueInput from "./ValueInput.tsx";

interface AttributeProps {
  title: string;
  value: number;
  derivedValue: number;
  derivedValueLabel: string;
  onValueChange?: (value: number) => void;
}

export default function Attribute({
  title,
  value,
  derivedValue,
  derivedValueLabel,
  onValueChange,
}: AttributeProps) {
  return (
    <Box sx={{ textAlign: "center" }}>
      <Typography variant="h2">{title}</Typography>

      <Stack direction="row" spacing={-4} sx={{ justifyContent: "center" }}>
        <ValueInput
          label={"sw"}
          labelPosition="bottom-left"
          value={getAttributeTargetNumber(value)}
          disabled
          size="large"
        />
        <Stack direction="column">
          <ValueInput
            label={"wert"}
            labelPosition="top-right"
            value={value}
            onValueChange={onValueChange}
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
