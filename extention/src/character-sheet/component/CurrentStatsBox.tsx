import {
  Box,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Stack,
  Typography,
} from "@mui/material";
import ValueInput from "./ValueInput.tsx";
import { EmptyBox, FilledBox } from "../../component/Rating.tsx";
import TextInput from "./TextInput.tsx";
import useCharacterSheet from "../hook/useCharacterSheet.ts";
import { useMemo } from "react";

export default function CurrentStatsBox() {
  const { character } = useCharacterSheet();

  const load = useMemo(() => {
    if (!character) return 0;

    return (
      (character.sheet.armor?.load || 0) +
      (character.sheet.helm?.load || 0) +
      (character.sheet.shield?.load || 0) +
      character.sheet.weapons.reduce(
        (accumulator, weapon) => accumulator + weapon.load,
        0,
      )
    );
  }, [character]);

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={-5} sx={{ justifyContent: "center" }}>
        <Box>
          <Typography
            variant="h4"
            sx={{ marginBottom: 3, textAlign: "center" }}
          >
            Aktuelle Ausdauer
          </Typography>
          <Stack direction="row" spacing={-4} sx={{ justifyContent: "center" }}>
            <Stack>
              <ValueInput label="belastung" value={load} labelPosition="top" />
              <ValueInput
                label="erschöpfung"
                value={0}
                labelPosition="bottom"
              />
            </Stack>
            <ValueInput value={0} size="large" />
          </Stack>
        </Box>
        <Box>
          <Typography
            variant="h4"
            sx={{ marginBottom: 3, textAlign: "center" }}
          >
            Aktuelle Hoffnung
          </Typography>
          <Stack direction="row" spacing={-4} sx={{ justifyContent: "center" }}>
            <ValueInput value={0} size="large" />
            <Stack>
              <ValueInput label="schatten" value={0} labelPosition="top" />
              <ValueInput
                label="schattenmale"
                value={0}
                labelPosition="bottom"
              />
            </Stack>
          </Stack>
        </Box>
      </Stack>
      <Box>
        <Typography variant="h4" sx={{ textAlign: "center" }}>
          Zustände
        </Typography>
        <Stack direction="row" spacing={1}>
          <FormGroup>
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checkedIcon={<FilledBox />}
                  icon={<EmptyBox />}
                />
              }
              label="Erschöpft"
            />
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checkedIcon={<FilledBox />}
                  icon={<EmptyBox />}
                />
              }
              label="Verzweifelt"
            />
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checkedIcon={<FilledBox />}
                  icon={<EmptyBox />}
                />
              }
              label="Verwundet"
            />
          </FormGroup>
          <TextInput label="Verletzung" />
        </Stack>
      </Box>
    </Stack>
  );
}
