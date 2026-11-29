import {
  cultureEquipmentProblem,
  culturalEquipmentLoad,
  equipmentRestrictions,
} from "../../assets/cultureEquipment";
import AddIcon from "@mui/icons-material/Add";
import { DetailSection, DetailSections } from "./CreationDetails";
import { CreationCardGrid } from "./CreationCardGrid";
import { CreationStepLayout } from "./CreationStepLayout";
import { SelectionIllustration } from "./SelectionIllustration";
import {
  Alert,
  Autocomplete,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { StepActions } from "./StepActions.tsx";
import { useState } from "react";
import {
  ALL_ARMORS,
  ALL_HELM,
  ALL_SHIELDS,
  ALL_WEAPONS,
} from "../../assets/WarGear.ts";
import { CombatCapabilities } from "../../assets/CombatCapabilities.ts";
import useCreate from "../hook/useCreate.ts";
import {
  type HeartSkills,
  HeartSkillsList,
  type StrengthSkills,
  StrengthSkillsList,
  type WitsSkills,
  WitsSkillsList,
} from "../../assets/Skills.ts";

import type { StandardOfLiving } from "../../assets/Cultuers.ts";

interface EquipmentStepProps {
  onNext: () => void;
  onBack: () => void;
}

const allCombatCapabilities: CombatCapabilities[] = [
  CombatCapabilities.GRAPPLE,
  CombatCapabilities.SWORDS,
  CombatCapabilities.SPEARS,
  CombatCapabilities.AXES,
  CombatCapabilities.BOWS,
];

export const EquipmentStep = ({ onNext, onBack }: EquipmentStepProps) => {
  const {
    character,
    selectedCulture,
    addWeapon,
    addArmor,
    addShield,
    addHelm,
    addItem,
    removeItem,
  } = useCreate();

  const [combatCapabilityFilter, setCombatCapabilityFilter] = useState<
    CombatCapabilities[]
  >(allCombatCapabilities);
  const [itemName, setItemName] = useState<string | null>(null);
  const [itemSkill, setItemSkill] = useState<
    StrengthSkills | HeartSkills | WitsSkills | null
  >(null);

  const [itemError, setItemError] = useState<string | null>(null);
  const handleAddItem = () => {
    if (!itemName || !itemSkill) {
      setItemError("Bitte wähle einen Namen und eine Fähigkeit aus.");
      return;
    }

    setItemError(null);
    addItem({
      name: itemName,
      skill: itemSkill,
    });

    setItemName(null);
    setItemSkill(null);
  };

  const weapons = ALL_WEAPONS.slice(1);
  const cultureName = selectedCulture ?? character.sheet.culture;
  const restrictions = equipmentRestrictions(cultureName);
  const invalidEquipment = [
    ...character.sheet.weapons,
    ...(character.sheet.armor ? [character.sheet.armor] : []),
    ...(character.sheet.shield ? [character.sheet.shield] : []),
  ].some((gear) => cultureEquipmentProblem(cultureName, gear));

  const itemLimit: Record<StandardOfLiving, number> = {
    Arm: 0,
    Bescheiden: 1,
    Gewöhnlich: 2,
    Wohlhabend: 3,
    Reich: 4,
    "Sehr Reich": 4,
  };

  const itemSkillOptions: {
    attribute: string;
    name: StrengthSkills | HeartSkills | WitsSkills;
  }[] = [
    ...StrengthSkillsList.map((skill) => ({
      attribute: "Kraft",
      name: skill,
    })),
    ...HeartSkillsList.map((skill) => ({
      attribute: "Mut",
      name: skill,
    })),
    ...WitsSkillsList.map((skill) => ({
      attribute: "Verstand",
      name: skill,
    })),
  ];

  return (
    <CreationStepLayout
      title="Anfängliche Ausrüstung"
      actions={
        <StepActions
          onNext={onNext}
          onBack={onBack}
          nextDisabled={invalidEquipment}
        />
      }
    >
      <Stack spacing={0}>
        {restrictions && (
          <Alert severity="info">{restrictions.description}</Alert>
        )}
        {invalidEquipment && (
          <Alert severity="warning">
            Bitte die für Kultur oder Lebensstandard nicht erlaubte Ausrüstung
            abwählen.
          </Alert>
        )}
        <Alert severity="info">
          Lebensstandard: {selectedCulture?.standardOfLiving ?? "–"}. Kettenhemd
          und Schild ab Gewöhnlich; Kettenrüstung und großer Schild ab
          Wohlhabend.
        </Alert>
        <DetailSections>
          <DetailSection title="Waffen" initiallyOpen>
            <Stack spacing={2}>
              {" "}
              <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                {allCombatCapabilities.map((capability) => (
                  <Chip
                    size="small"
                    label={capability}
                    color="primary"
                    variant={
                      combatCapabilityFilter.includes(capability)
                        ? "filled"
                        : "outlined"
                    }
                    key={capability}
                    onClick={() =>
                      setCombatCapabilityFilter((prev) =>
                        prev.includes(capability)
                          ? prev.filter((c) => c !== capability)
                          : [...prev, capability],
                      )
                    }
                  />
                ))}
                <Chip
                  size="small"
                  label="ALLE"
                  color="secondary"
                  variant={
                    combatCapabilityFilter.length === 5 ? "filled" : "outlined"
                  }
                  onClick={() =>
                    setCombatCapabilityFilter(allCombatCapabilities)
                  }
                />
                <Chip
                  size="small"
                  label="KEINE"
                  color="secondary"
                  variant={
                    combatCapabilityFilter.length === 0 ? "filled" : "outlined"
                  }
                  onClick={() => setCombatCapabilityFilter([])}
                />
              </Stack>
              <CreationCardGrid maxColumns={2}>
                {weapons
                  .filter(
                    (weapon) =>
                      !cultureEquipmentProblem(cultureName, weapon) ||
                      character.sheet.weapons.some(
                        (entry) => entry.name === weapon.name,
                      ),
                  )
                  .filter((weapon) =>
                    combatCapabilityFilter.includes(weapon.combatCapability),
                  )
                  .map((weapon, index) => (
                    <Card
                      key={`${index}-weapon-card`}
                      sx={{
                        flex: "1 1 240px",
                        minWidth: 0,
                        maxWidth: "100%",
                        border:
                          character?.sheet?.weapons?.filter(
                            (w) => w.name === weapon.name,
                          )?.length > 0
                            ? "#880000 solid 1px"
                            : "rgba(0,0,0,0) solid 1px",
                      }}
                    >
                      <CardActionArea
                        aria-label={`${weapon.name} auswählen`}
                        disabled={
                          Boolean(
                            cultureEquipmentProblem(cultureName, weapon),
                          ) &&
                          !character.sheet.weapons.some(
                            (entry) => entry.name === weapon.name,
                          )
                        }
                        onClick={() => addWeapon(weapon)}
                      >
                        <CardHeader
                          title={
                            <Typography variant="h3">{weapon.name}</Typography>
                          }
                          subheader={
                            weapon.description ? weapon.description : "-"
                          }
                        />
                        <SelectionIllustration
                          src={weapon.image}
                          alt={weapon.name}
                        />
                        <CardContent>
                          <Stack
                            direction="row"
                            sx={{ justifyContent: "space-between" }}
                          >
                            <Stack spacing={1}>
                              <Typography variant="caption">Schaden</Typography>
                              <Typography variant="caption">
                                Verletzung
                              </Typography>
                              <Typography variant="caption">
                                Belastung
                              </Typography>
                              <Typography variant="caption">
                                Kampffähigkeit
                              </Typography>
                            </Stack>
                            <Stack spacing={1}>
                              <Typography>{weapon.damage}</Typography>
                              <Typography>{weapon.injury}</Typography>
                              <Typography>{weapon.load}</Typography>
                              <Typography>{weapon.combatCapability}</Typography>
                            </Stack>
                          </Stack>
                        </CardContent>
                      </CardActionArea>
                    </Card>
                  ))}
              </CreationCardGrid>
            </Stack>
          </DetailSection>
          <DetailSection title="Rüstung">
            <Stack spacing={2}>
              <CreationCardGrid maxColumns={2}>
                {ALL_ARMORS.filter(
                  (armor) =>
                    !cultureEquipmentProblem(cultureName, armor) ||
                    character.sheet.armor?.name === armor.name,
                ).map((armor, index) => (
                  <Card
                    key={`${index}-armor-card`}
                    sx={{
                      flex: "1 1 240px",
                      minWidth: 0,
                      maxWidth: "100%",
                      border:
                        character.sheet.armor?.name === armor.name
                          ? "#880000 solid 1px"
                          : "rgba(0,0,0,0) solid 1px",
                    }}
                  >
                    <CardActionArea
                      aria-label={`${armor.name} auswählen`}
                      onClick={() => addArmor(armor)}
                    >
                      <CardHeader
                        title={
                          <Typography variant="h3">{armor.name}</Typography>
                        }
                      />
                      <SelectionIllustration
                        src={armor.image}
                        alt={armor.name}
                      />
                      <CardContent>
                        <Stack
                          direction="row"
                          sx={{ justifyContent: "space-between" }}
                        >
                          <Stack spacing={1}>
                            <Typography variant="caption">Schutz</Typography>
                            <Typography variant="caption">Belastung</Typography>
                          </Stack>
                          <Stack spacing={1}>
                            <Typography>{armor.protection}</Typography>
                            <Typography>
                              {culturalEquipmentLoad(cultureName, armor)}
                            </Typography>
                          </Stack>
                        </Stack>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                ))}

                {ALL_HELM.map((helm, index) => (
                  <Card
                    key={`${index}-helm-card`}
                    sx={{
                      flex: "1 1 240px",
                      minWidth: 0,
                      maxWidth: "100%",
                      border:
                        character.sheet.helm?.name === helm.name
                          ? "#880000 solid 1px"
                          : "rgba(0,0,0,0) solid 1px",
                    }}
                  >
                    <CardActionArea
                      aria-label={`${helm.name} auswählen`}
                      onClick={() => addHelm(helm)}
                    >
                      <CardHeader
                        title={
                          <Typography variant="h3">{helm.name}</Typography>
                        }
                      />
                      <SelectionIllustration src={helm.image} alt={helm.name} />
                      <CardContent>
                        <Stack
                          direction="row"
                          divider={<Divider />}
                          sx={{ justifyContent: "space-between" }}
                        >
                          <Stack spacing={1}>
                            <Typography variant="caption">Schutz</Typography>
                            <Typography variant="caption">Belastung</Typography>
                          </Stack>
                          <Stack spacing={1}>
                            <Typography>{helm.protection}</Typography>
                            <Typography>
                              {culturalEquipmentLoad(cultureName, helm)}
                            </Typography>
                          </Stack>
                        </Stack>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                ))}
              </CreationCardGrid>
            </Stack>
          </DetailSection>
          <DetailSection title="Schilde">
            <Stack spacing={2}>
              <CreationCardGrid maxColumns={2}>
                {ALL_SHIELDS.filter(
                  (shield) =>
                    !cultureEquipmentProblem(cultureName, shield) ||
                    character.sheet.shield?.name === shield.name,
                ).map((shield, index) => (
                  <Card
                    key={`${index}-shild-card`}
                    sx={{
                      flex: "1 1 240px",
                      minWidth: 0,
                      maxWidth: "100%",
                      border:
                        character.sheet.shield?.name === shield.name
                          ? "#880000 solid 1px"
                          : "rgba(0,0,0,0) solid 1px",
                    }}
                  >
                    <CardActionArea
                      aria-label={`${shield.name} auswählen`}
                      disabled={
                        Boolean(cultureEquipmentProblem(cultureName, shield)) &&
                        character.sheet.shield?.name !== shield.name
                      }
                      onClick={() => addShield(shield)}
                    >
                      <CardHeader
                        title={
                          <Typography variant="h3">{shield.name}</Typography>
                        }
                      />
                      <SelectionIllustration
                        src={shield.image}
                        alt={shield.name}
                      />
                      <CardContent>
                        <Stack
                          direction="row"
                          divider={<Divider />}
                          sx={{ justifyContent: "space-between" }}
                        >
                          <Stack spacing={1}>
                            <Typography variant="caption">
                              Paradebonus
                            </Typography>
                            <Typography variant="caption">Belastung</Typography>
                          </Stack>
                          <Stack spacing={1}>
                            <Typography>{shield.parry}</Typography>
                            <Typography>{shield.load}</Typography>
                          </Stack>
                        </Stack>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                ))}
              </CreationCardGrid>
            </Stack>
          </DetailSection>
          <DetailSection title="Nützliche Gegenstände">
            <Stack spacing={2}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Gegenstand</TableCell>
                    <TableCell>Fertigkeit</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {character.sheet.items.map((item, index) => (
                    <TableRow key={`${index}-stuff-row`}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{item.skill}</TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => removeItem(item)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {itemLimit[selectedCulture!.standardOfLiving] -
                    character.sheet.items.length >
                    0 && (
                    <TableRow>
                      <TableCell>
                        <TextField
                          label="Gegenstand"
                          size="small"
                          fullWidth
                          required
                          defaultValue={itemName}
                          onChange={(e) => setItemName(e.target.value)}
                        />
                      </TableCell>
                      <TableCell>
                        <Autocomplete
                          disablePortal
                          options={itemSkillOptions}
                          size="small"
                          fullWidth
                          getOptionLabel={(option) => option.name}
                          groupBy={(option) => option.attribute}
                          value={itemSkillOptions.find(
                            (option) => option.name === itemSkill,
                          )}
                          onChange={(_, newValue) =>
                            setItemSkill(newValue!.name)
                          }
                          renderInput={(params) => (
                            <TextField {...params} label="Fähigkeit" required />
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          startIcon={<AddIcon />}
                          size="small"
                          color="primary"
                          fullWidth
                          onClick={handleAddItem}
                        >
                          Hinzufügen
                        </Button>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              {itemError && <Alert severity="warning">{itemError}</Alert>}
            </Stack>
          </DetailSection>
        </DetailSections>
      </Stack>
    </CreationStepLayout>
  );
};
