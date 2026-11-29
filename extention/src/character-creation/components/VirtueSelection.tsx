import {
  Box,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Stack,
  Typography,
  Chip,
} from "@mui/material";
import useCreate from "../hook/useCreate";
import { useDraftState } from "../drafts/context";
import { VIRTUES } from "../../assets/Virtues";

export function VirtueSelection() {
  const { character, selectedVirtue, setVirtue } = useCreate();
  const [mode, setMode] = useDraftState("virtueMode", selectedVirtue?.id ?? "");
  const [skills, setSkills] = useDraftState<string[]>(
    "virtueSkills",
    selectedVirtue?.id === "mastery" ? selectedVirtue.skills : [],
  );
  const [attribute, setAttribute] = useDraftState<string>(
    "virtueAttribute",
    selectedVirtue?.id === "prowess" ? selectedVirtue.attribute : "",
  );
  const validAttribute = (
    value: string,
  ): value is "strength" | "heart" | "wits" =>
    ["strength", "heart", "wits"].includes(value);
  return (
    <Stack spacing={2}>
      <Typography variant="body2">
        Bei Spielbeginn wählst du einen allgemeinen Vorteil. Bei späteren
        Weisheitssteigerungen dürfen allgemeine Vorteile auch mehrfach gewählt
        werden.
      </Typography>
      <FormControl>
        <FormLabel>Anfangsvorteil wählen</FormLabel>
        <RadioGroup
          value={mode}
          onChange={(event) => {
            const id = event.target.value;
            if (!VIRTUES.some((virtue) => virtue.id === id)) return;
            setMode(id);
            if (id === "mastery")
              setVirtue(skills.length === 2 ? { id, skills } : null);
            else if (id === "prowess")
              setVirtue(validAttribute(attribute) ? { id, attribute } : null);
            else
              setVirtue({
                id: id as
                  | "confidence"
                  | "sure-shot"
                  | "hardiness"
                  | "nimbleness",
              });
          }}
        >
          {VIRTUES.map((virtue) => (
            <Box key={virtue.id}>
              <FormControlLabel
                value={virtue.id}
                control={<Radio />}
                label={virtue.name}
              />
              <Typography variant="body2" sx={{ ml: 4 }}>
                {virtue.effect}
              </Typography>
            </Box>
          ))}
        </RadioGroup>
      </FormControl>
      {mode === "mastery" && (
        <Box>
          <Typography>Zwei Fertigkeiten für Können wählen</Typography>
          <Stack
            direction="row"
            useFlexGap
            sx={{ flexWrap: "wrap" }}
            spacing={1}
          >
            {Object.values(character.sheet.skills)
              .flat()
              .map((skill) => (
                <Chip
                  key={skill.name}
                  label={skill.name}
                  color="primary"
                  variant={skills.includes(skill.name) ? "filled" : "outlined"}
                  aria-pressed={skills.includes(skill.name)}
                  onClick={() => {
                    const next = skills.includes(skill.name)
                      ? skills.filter((name) => name !== skill.name)
                      : skills.length < 2
                        ? [...skills, skill.name]
                        : skills;
                    setSkills(next);
                    setVirtue(
                      next.length === 2
                        ? { id: "mastery", skills: next }
                        : null,
                    );
                  }}
                />
              ))}
          </Stack>
        </Box>
      )}
      {mode === "prowess" && (
        <FormControl>
          <FormLabel>Attribut für Tüchtigkeit</FormLabel>
          <RadioGroup
            value={attribute}
            onChange={(event) => {
              const value = event.target.value;
              if (!validAttribute(value)) return;
              setAttribute(value);
              setVirtue({ id: "prowess", attribute: value });
            }}
          >
            {(
              [
                ["strength", "Kraft"],
                ["heart", "Mut"],
                ["wits", "Verstand"],
              ] as const
            ).map(([value, label]) => (
              <FormControlLabel
                key={value}
                value={value}
                control={<Radio />}
                label={label}
              />
            ))}
          </RadioGroup>
        </FormControl>
      )}
    </Stack>
  );
}
