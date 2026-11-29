import { SheetActions } from "./component/SheetActions";
import { ExtensionPageHeader } from "../component/ExtensionPageHeader";
import { useStandalone } from "../context/StandaloneContext";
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
import { CharacterLoading } from "../component/CharacterLoading";
import CreateCharacterButton from "../component/CreateCharacterButton.tsx";
import { Text } from "./component/Text.tsx";
import { StrengthSkillsBox } from "./component/StrengthSkillsBox.tsx";
import { WitsSkillsBox } from "./component/WitsSkillsBox.tsx";
import { HeartSkillsBox } from "./component/HeartSkillsBox.tsx";
import { CharacterDetailField } from "./component/CharacterDetailField";

export default function Sheet() {
  const standalone = useStandalone();
  const { character } = useCharacterSheet();
  return (
    <Stack spacing={2} sx={{ minWidth: 0 }}>
      {!standalone && (
        <ExtensionPageHeader
          title={character?.name ?? "Charakter"}
          actions={<SheetActions character={character} />}
          closeLabel="Charakterbogen schließen"
        />
      )}
      <SheetContent />
    </Stack>
  );
}

function SheetContent() {
  const standalone = useStandalone();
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
    return <CharacterLoading variant="sheet" />;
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
    <Stack
      spacing={3}
      sx={{
        height: "100%",
        width: "100%",
        minWidth: 0,
        containerType: "inline-size",
      }}
    >
      {standalone && (
        <Typography
          variant="h1"
          sx={{ textAlign: "center", overflowWrap: "anywhere" }}
        >
          {character.name}
        </Typography>
      )}
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          "@container (min-width: 600px)": {
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          },
        }}
      >
        {[
          ["Schätze", character.sheet.treasure],
          ["Abenteuerpunkte", character.sheet.adventure],
          ["Fertigkeitspunkte", character.sheet.skill],
          ["Gemeinschaftswert", character.sheet.fellowship],
        ].map(([label, value]) => (
          <Stack
            key={label}
            spacing={0.5}
            sx={{ alignItems: "center", minWidth: 0 }}
          >
            <ValueInput
              inputLabel={String(label)}
              value={Number(value) || 0}
              disabled
            />
            <Typography
              variant="caption"
              sx={{ textAlign: "center", overflowWrap: "anywhere" }}
            >
              {label}
            </Typography>
          </Stack>
        ))}
      </Box>
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: "minmax(0, 1fr)",
          "@container (min-width: 600px)": {
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          },
        }}
      >
        <Stack spacing={2} sx={{ minWidth: 0 }}>
          <CharacterDetailField
            kind="culture"
            value={character.sheet.culture}
          />
          <Text label="Kulturelle Gabe" content={character.sheet?.blessing} />
          <CharacterDetailField
            kind="calling"
            value={character.sheet.calling}
          />
          <CharacterDetailField
            kind="shadowPath"
            value={character.sheet.shadowPath}
          />
        </Stack>
        <Box
          sx={{
            textAlign: "center",
            order: -1,
            "@container (min-width: 600px)": { order: 0 },
          }}
        >
          <PortraitRing name={character.name} portrait={character.portrait} />
        </Box>
        <Stack spacing={2} sx={{ minWidth: 0 }}>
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
      </Box>
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: "minmax(0, 1fr)",
          "@container (min-width: 780px)": {
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          },
        }}
      >
        <Stack spacing={2} sx={{ minWidth: 0 }} divider={<Divider flexItem />}>
          <StrengthBox />
          <StrengthSkillsBox />
          <CombatBox />
          <WarGearBox />
        </Stack>
        <Stack spacing={2} sx={{ minWidth: 0 }}>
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
        <Stack spacing={2} sx={{ minWidth: 0 }} divider={<Divider flexItem />}>
          <WitsBox />
          <WitsSkillsBox />
          <VirtuesBox />
          <CurrentStatsBox />
        </Stack>
      </Box>
    </Stack>
  );
}
