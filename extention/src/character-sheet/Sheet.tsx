import RefreshIcon from "@mui/icons-material/Refresh";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import { findPatron } from "../assets/Patrons";
import {
  IconButton,
  Tooltip,
  Alert,
  Button,
  Box,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import ValueInput from "./component/ValueInput.tsx";
import { PortraitRing } from "../portraits/PortraitRing";
import StrengthBox from "./component/StrengthBox.tsx";
import CombatBox from "./component/CombatBox.tsx";
import WarGearBox from "./component/WarGearBox.tsx";
import HeartBox from "./component/HeartBox.tsx";
import RewardsBox from "./component/RewardsBox.tsx";
import EquipmentBox from "./component/EquipmentBox.tsx";
import WitsBox from "./component/WitsBox.tsx";
import VirtuesBox from "./component/VirtuesBox.tsx";
import CurrentStatsBox from "./component/CurrentStatsBox.tsx";
import useCharacterSheet from "./hook/useCharacterSheet.ts";
import Loading from "../component/Loading.tsx";
import CreateCharacterButton from "../component/CreateCharacterButton.tsx";
import { Text } from "./component/Text.tsx";
import { StrengthSkillsBox } from "./component/StrengthSkillsBox.tsx";
import { WitsSkillsBox } from "./component/WitsSkillsBox.tsx";
import { HeartSkillsBox } from "./component/HeartSkillsBox.tsx";
import { CharacterDetailField } from "./component/CharacterDetailField";

export default function Sheet() {
  const { character, isLoading, error, retry } = useCharacterSheet();

  if (error)
    return (
      <Stack spacing={2}>
        <Alert severity="error">{error.message}</Alert>
        <Button startIcon={<RefreshIcon />} onClick={retry}>
          Erneut versuchen
        </Button>
      </Stack>
    );

  if (isLoading) {
    return <Loading />;
  }

  if (!character) {
    return (
      <Stack sx={{ height: "100%" }}>
        <Typography variant="h1" sx={{ textAlign: "center", marginBottom: 2 }}>
          Kein Character gefunden
        </Typography>

        <CreateCharacterButton />
      </Stack>
    );
  }

  const patron = findPatron(character.sheet.patreon);
  return (
    <Stack spacing={2} sx={{ height: "100%", width: "100%" }}>
      <Stack
        direction="row"
        sx={{
          marginBottom: 8,
        }}
      >
        <Box sx={{ flex: 1 }}>
          <ValueInput
            label="schätze"
            value={character.sheet?.treasure || 0}
            disabled
          />
        </Box>
        <Box sx={{ flex: 1, textAlign: "center" }}>
          <Typography variant="h1">{character.name}</Typography>
        </Box>
        <Stack
          direction="row"
          spacing={4}
          sx={{ flex: 1, justifyContent: "space-between" }}
        >
          <ValueInput
            label="abenteuerpunkte"
            value={character.sheet?.adventure || 0}
            disabled
          />
          <ValueInput
            label="fertigkeitspunkte"
            value={character.sheet?.skill || 0}
            disabled
          />
          <ValueInput
            label="gemeinschafts wert"
            value={character.sheet?.fellowship || 0}
            disabled
          />
        </Stack>
      </Stack>
      <Stack direction="row" spacing={2}>
        <Stack spacing={2} sx={{ flex: 1 }}>
          <CharacterDetailField
            kind="culture"
            value={character.sheet.culture}
          />
          <Text label="Kulturelle Gabe" content={character.sheet?.blessing} />
          <CharacterDetailField
            kind="calling"
            value={character.sheet.calling}
          />
          <Text label="Schattenpfad" content={character.sheet?.shadowPath} />
        </Stack>
        <Box sx={{ flex: 1, textAlign: "center" }}>
          <PortraitRing name={character.name} portrait={character.portrait} />
        </Box>
        <Stack spacing={2} sx={{ flex: 1 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <CharacterDetailField
              kind="patron"
              value={character.sheet.patreon}
              labelPosition="right"
            />
            {patron && (
              <Tooltip
                title={`Gemeinschaftsbonus: +${patron.bonus}. ${patron.effect}`}
              >
                <IconButton size="small" aria-label="Gönnerwirkung anzeigen">
                  <InfoOutlined fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
          <Text
            label="Einzigartige Merkmale"
            content={character.sheet?.features.join(", ")}
            lablePosition="right"
          />
          <Text
            label="Makel"
            content={character.sheet?.flaws.join(", ")}
            lablePosition="right"
          />
        </Stack>
      </Stack>
      <Stack
        direction={{ sm: "row", xs: "column" }}
        spacing={2}
        divider={<Divider orientation="vertical" variant="double" flexItem />}
      >
        <Stack spacing={2} sx={{ flex: 1 }} divider={<Divider flexItem />}>
          <StrengthBox />
          <StrengthSkillsBox />
          <CombatBox />
          <WarGearBox />
        </Stack>
        <Stack spacing={2} sx={{ flex: 1 }}>
          <HeartBox />
          <Divider flexItem>
            <Typography variant="h4">fertigkeiten</Typography>
          </Divider>
          <HeartSkillsBox />
          <Divider flexItem />
          <RewardsBox />
          <Divider flexItem />
          <EquipmentBox />
        </Stack>
        <Stack spacing={2} sx={{ flex: 1 }} divider={<Divider flexItem />}>
          <WitsBox />
          <WitsSkillsBox />
          <VirtuesBox />
          <CurrentStatsBox />
        </Stack>
      </Stack>
    </Stack>
  );
}
