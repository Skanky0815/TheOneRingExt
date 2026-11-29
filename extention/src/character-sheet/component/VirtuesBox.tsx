import ExpandMore from "@mui/icons-material/ExpandMore";
import { CulturalVirtueReference } from "../../component/CulturalVirtueReference";
import { VIRTUES, virtueName } from "../../assets/Virtues";
import useCharacterSheet from "../hook/useCharacterSheet";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
  Stack,
  Typography,
} from "@mui/material";
import ValueInput from "./ValueInput.tsx";

export default function VirtuesBox() {
  const { character } = useCharacterSheet();
  const virtue = character?.sheet.initialVirtue;
  return (
    <Box>
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: "center",
          justifyContent: "end",
          position: "relative",
        }}
      >
        <Typography
          variant="h3"
          sx={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
          }}
        >
          vorteile
        </Typography>
        <Box sx={{ justifySelf: "end" }}>
          <ValueInput
            label="weisheit"
            value={character?.sheet.wisdom ?? 1}
            disabled
          />
        </Box>
      </Stack>
      {virtue ? (
        <Stack spacing={1} sx={{ mt: 2 }}>
          <Typography>
            {virtueName(virtue)}
            {virtue.id === "mastery"
              ? `: ${virtue.skills.join(", ")}`
              : virtue.id === "prowess"
                ? `: ${{ strength: "Kraft", heart: "Mut", wits: "Verstand" }[virtue.attribute]}`
                : ""}
          </Typography>
          <Typography variant="body2">
            {VIRTUES.find((item) => item.id === virtue.id)!.effect}
          </Typography>
        </Stack>
      ) : (
        <Typography sx={{ mt: 2 }}>Kein Anfangsvorteil hinterlegt.</Typography>
      )}
      {character && (
        <Accordion sx={{ mt: 2 }}>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="h4">
              Kulturelle Vorteile nachschlagen
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <CulturalVirtueReference
              culture={character.sheet.culture}
              wisdom={character.sheet.wisdom ?? 1}
            />
          </AccordionDetails>
        </Accordion>
      )}
    </Box>
  );
}
