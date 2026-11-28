import { Box, TextField } from "@mui/material";

interface TextInputProps {
  label?: string;
  value?: string | number | undefined | null;
  disabled?: boolean;
  type?: string;
}

export default function TextInput({
  label,
  value,
  type = "text",
  disabled = false,
}: TextInputProps) {
  return (
    <Box>
      <TextField
        type={type}
        label={label}
        disabled={disabled}
        value={value}
        fullWidth
        variant="standard"
        sx={{
          "& .MuiInput-underline:before": {
            borderBottomColor: "rgba(46,36,36,0.3)",
          },
        }}
      />
    </Box>
  );
}
