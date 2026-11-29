import { culturalEquipmentLoad } from "../../assets/cultureEquipment";
import EquipmentManager from "../equipment/EquipmentManager";
import { Box, Stack, Typography } from "@mui/material";
import useCharacterSheet from "../hook/useCharacterSheet.ts";
import { type Armor, type Helm, type Shield } from "../../assets/WarGear.ts";

interface EquipmentBoxProps extends EmptyEquipmentRow {
  equipment: Armor | Helm | Shield;
}

function EquipmentRow({ name, typeName, equipment }: EquipmentBoxProps) {
  const { character } = useCharacterSheet();
  const value = "parry" in equipment ? equipment.parry : equipment.protection;

  return (
    <Stack direction="row" spacing={1}>
      <Box sx={{ width: "122px" }}>
        <Box sx={{ borderBottom: "solid 1px #2e2424" }}>{equipment.name}</Box>
        <Typography sx={{ fontWeight: "bold" }}>{name}</Typography>
      </Box>
      <Box sx={{ flex: 1 }}>
        <Box sx={{ borderBottom: "solid 1px #2e2424" }}>{value}</Box>
        <Typography variant="body2">{typeName}</Typography>
      </Box>
      <Box sx={{ flex: 1 }}>
        <Box sx={{ borderBottom: "solid 1px #2e2424" }}>
          {culturalEquipmentLoad(character?.sheet.culture, equipment)}
        </Box>
        <Typography variant="body2">Belastung</Typography>
      </Box>
    </Stack>
  );
}

interface EmptyEquipmentRow {
  name: string;
  typeName: "Schutz" | "Parade";
}

function EmptyEquipmentRow({ name, typeName }: EmptyEquipmentRow) {
  return (
    <Stack direction="row" spacing={1}>
      <Box sx={{ width: "122px" }}>
        <Box sx={{ borderBottom: "solid 1px #2e2424", height: "30px" }} />
        <Typography sx={{ fontWeight: "bold" }}>{name}</Typography>
      </Box>
      <Box sx={{ flex: 1 }}>
        <Box sx={{ borderBottom: "solid 1px #2e2424", height: "30px" }} />
        <Typography variant="body2">{typeName}</Typography>
      </Box>
      <Box sx={{ flex: 1 }}>
        <Box sx={{ borderBottom: "solid 1px #2e2424", height: "30px" }} />
        <Typography variant="body2">Belastung</Typography>
      </Box>
    </Stack>
  );
}

export default function EquipmentBox() {
  const { character } = useCharacterSheet();

  return (
    <Stack spacing={1}>
      {(character?.sheet.armor && (
        <EquipmentRow
          name="Rüstung"
          typeName="Schutz"
          equipment={character.sheet.armor}
        />
      )) || <EmptyEquipmentRow typeName="Schutz" name="Rüstung" />}
      {(character?.sheet.helm && (
        <EquipmentRow
          name="Helm"
          typeName="Schutz"
          equipment={character.sheet.helm}
        />
      )) || <EmptyEquipmentRow typeName="Schutz" name="Helm" />}
      {(character?.sheet.shield && (
        <EquipmentRow
          name="Schild"
          typeName="Parade"
          equipment={character.sheet.shield}
        />
      )) || <EmptyEquipmentRow name="Schild" typeName="Parade" />}
      <EquipmentManager key={character?.id} />
    </Stack>
  );
}
