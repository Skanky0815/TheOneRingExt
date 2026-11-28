import type { CultureChoices } from "../helper/creationSources";
import { cultureProblems } from "../helper/validateCulture";
import {
  Alert,
  Card,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  CardActionArea,
  CardContent,
  CardMedia,
  Checkbox,
  Chip,
  Divider,
  IconButton,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tooltip,
  Typography,
} from "@mui/material";
import type { Attribute, Culture } from "../../assets/Cultuers.ts";
import { Fragment, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import { ID } from "../../App.tsx";
import { Casino as DiceIcon } from "@mui/icons-material";
import {
  DICE_PLUS_CHANNELS,
  rollResultChannel,
  type RollRequest,
  type RollResult,
} from "../../libs/dicePlus.ts";
import { CombatCapabilities } from "../../assets/CombatCapabilities.ts";
import type { CombatCapability } from "../../character-sheet/context/CharacterSheetContext.tsx";
import {
  CardCompletionMarker,
  type CardRequirement,
} from "./CardCompletionMarker.tsx";

type CultureCardProps = {
  culture: Culture;
  onSelect: (
    culture: Culture,
    selectedAttributeRow: number,
    selectedFeatures: string[],
    selectedCombatCapabilities: CombatCapability[],
    bonusAttribute?: keyof Attribute,
  ) => void;
  selected: boolean;
  initialChoices?: CultureChoices | null;
};

export function CultureCard(props: CultureCardProps) {
  const problems = cultureProblems(props.culture);
  if (problems.length) {
    return (
      <Card sx={{ maxWidth: 400 }}>
        <CardContent>
          <Typography variant="h2" sx={{ mb: 1 }}>
            {props.culture.name}
          </Typography>
          <Chip label="Noch nicht verfügbar" size="small" sx={{ mb: 1 }} />
          <Typography sx={{ mb: 2 }}>{props.culture.description}</Typography>
          <Alert severity="info">
            Für diese Kultur fehlen vollständige Erstellungsdaten:{" "}
            {problems.join(", ")}. Die Auswahl wird nach dem Regelabgleich
            freigeschaltet.
          </Alert>
        </CardContent>
      </Card>
    );
  }
  return <AvailableCultureCard {...props} />;
}

function AvailableCultureCard({
  culture,
  onSelect,
  selected,
  initialChoices,
}: CultureCardProps) {
  const [tab, setTab] = useState(0);
  const [bonusAttribute, setBonusAttribute] = useState<
    keyof Attribute | undefined
  >(initialChoices?.bonusAttribute);
  const [selectedAttributeRow, setSelectedAttributeRow] = useState<
    number | undefined
  >(initialChoices?.attributeRow);
  const [selectedAttributeRowLoading, setSelectedAttributeRowLoading] =
    useState(false);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(
    () => initialChoices?.features ?? [],
  );
  const [selectedCombatCapabilities, setSelectedCombatCapabilities] = useState<
    CombatCapability[]
  >(() => initialChoices?.combatCapabilities ?? []);

  const handleFeatureSelection = (feature: string) => {
    setSelectedFeatures((prev) => {
      if (prev.includes(feature)) {
        return prev.filter((c) => c !== feature);
      }

      if (prev.length < culture.distinctiveFeatures.limit) {
        return [...prev, feature];
      }

      return prev;
    });
  };

  const handleRandomSkill = () => {
    setSelectedAttributeRowLoading(true);
    const rollId = `roll_${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 9)}`;

    const request: RollRequest = {
      rollId,
      playerId: OBR.player.id,
      playerName: "Charaktererstellung",
      rollTarget: "self",
      diceNotation: "1d6",
      showResults: true,
      timestamp: Date.now(),
      source: ID,
    };

    OBR.broadcast
      .sendMessage(DICE_PLUS_CHANNELS.rollRequest, request, {
        destination: "LOCAL",
      })
      .then(() => {
        const unsubscribe = OBR.broadcast.onMessage(
          rollResultChannel(ID),
          (message) => {
            const data = message.data as RollResult;

            if (data.rollId === rollId) {
              const skillIndex = data.result.totalValue - 1;

              setSelectedAttributeRow(
                skillIndex < 0 ? 0 : skillIndex > 5 ? 5 : skillIndex,
              );
              setSelectedAttributeRowLoading(false);
              unsubscribe();
            }
          },
        );
      });
  };

  const handleCombatProficiencySelection = (
    combatCapability: CombatCapabilities,
    value: number,
  ) => {
    setSelectedCombatCapabilities((prev) => {
      const alreadySelected = prev.some(
        (c) => c.name === combatCapability && c.value === value,
      );

      if (alreadySelected) {
        return prev.filter(
          (c) => !(c.name === combatCapability && c.value === value),
        );
      }

      const next = prev.filter(
        (c) => c.value !== value && c.name !== combatCapability,
      );

      return [...next, { name: combatCapability, value }];
    });
  };

  const isCombatProficiencySelected = (
    combatCapability: CombatCapabilities,
    value: number,
  ) =>
    selectedCombatCapabilities.some(
      (c) => c.name === combatCapability && c.value === value,
    );

  const isCombatProficiencyLocked = (
    combatCapability: CombatCapabilities,
    value: number,
  ) =>
    selectedCombatCapabilities.some(
      (c) => c.name === combatCapability && c.value !== value,
    );

  const selectableCombatCapabilities = [
    CombatCapabilities.AXES,
    CombatCapabilities.BOWS,
    CombatCapabilities.SWORDS,
    CombatCapabilities.SPEARS,
  ];

  const requirements: CardRequirement[] = [
    ...(culture.attributeBonus
      ? [
          {
            label: "Attribut für die kulturelle Gabe wählen",
            met: Boolean(bonusAttribute),
          },
        ]
      : []),
    {
      label: "Attributreihe wählen",
      met: selectedAttributeRow !== undefined,
    },
    {
      label: `Einzigartige Merkmale (${selectedFeatures.length}/${culture.distinctiveFeatures.limit})`,
      met: selectedFeatures.length === culture.distinctiveFeatures.limit,
    },
    {
      label: `Kampffähigkeiten (${selectedCombatCapabilities.length}/${culture.combatProficiencies.length})`,
      met:
        selectedCombatCapabilities.length ===
        culture.combatProficiencies.length,
    },
  ];

  const isComplete = requirements.every((requirement) => requirement.met);

  return (
    <Card
      key={culture.name}
      sx={{
        maxWidth: 400,
        position: "relative",
        border: selected ? "#880000 solid 1px" : "rgba(0,0,0,0) solid 1px",
      }}
    >
      <CardCompletionMarker requirements={requirements} />
      <CardActionArea
        disabled={!isComplete}
        sx={{ opacity: isComplete ? 1 : 0.6 }}
        onClick={() =>
          onSelect(
            culture,
            selectedAttributeRow!,
            selectedFeatures,
            selectedCombatCapabilities,
            bonusAttribute,
          )
        }
      >
        <CardMedia sx={{ height: 200 }} image={culture.image} />
        <CardContent>
          <Typography variant="h2" sx={{ marginBottom: 1 }}>
            {culture.name}
          </Typography>
          <Typography variant="body1">{culture.description}</Typography>
        </CardContent>
      </CardActionArea>
      <Divider />
      <CardContent sx={{ paddingTop: 0 }}>
        <Tabs
          value={tab}
          onChange={(_, value) => setTab(value)}
          variant="scrollable"
          scrollButtons
        >
          <Tab label="Attribute" />
          <Tab label="Abgeleitete Werte" />
          <Tab label="Fähigkeiten" />
          <Tab label="Kampffähigkeiten" />
          <Tab label="Einzigartige Merkmale" />
        </Tabs>
        {tab === 0 && (
          <Stack spacing={1}>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell align="center">
                      <Tooltip title="Eine Attributereihe auswürfeln">
                        <IconButton
                          onClick={handleRandomSkill}
                          color="primary"
                          loading={selectedAttributeRowLoading}
                        >
                          <DiceIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                    <TableCell align="center">Kraft</TableCell>
                    <TableCell align="center">Mut</TableCell>
                    <TableCell align="center">Verstand</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {culture.attributeTables.map((table, index) => (
                    <TableRow key={`${index}-attributes`}>
                      <TableCell align="center">
                        <Checkbox
                          size="small"
                          sx={{
                            p: 0,
                          }}
                          checked={selectedAttributeRow === index}
                          onChange={() => setSelectedAttributeRow(index)}
                        />
                      </TableCell>
                      <TableCell align="center">{table.strength}</TableCell>
                      <TableCell align="center">{table.heart}</TableCell>
                      <TableCell align="center">{table.wits}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {culture.attributeBonus && (
              <FormControl>
                <FormLabel id="cultural-attribute-bonus">
                  Kulturelle Gabe: +{culture.attributeBonus} auf
                </FormLabel>
                <RadioGroup
                  row
                  aria-labelledby="cultural-attribute-bonus"
                  value={bonusAttribute ?? ""}
                  onChange={(event) =>
                    setBonusAttribute(event.target.value as keyof Attribute)
                  }
                >
                  <FormControlLabel
                    value="strength"
                    control={<Radio size="small" />}
                    label="Kraft"
                  />
                  <FormControlLabel
                    value="heart"
                    control={<Radio size="small" />}
                    label="Mut"
                  />
                  <FormControlLabel
                    value="wits"
                    control={<Radio size="small" />}
                    label="Verstand"
                  />
                </RadioGroup>
              </FormControl>
            )}
          </Stack>
        )}
        {tab === 1 && (
          <TableContainer>
            <Table size="small">
              <TableBody>
                <TableRow>
                  <TableCell>Ausdauert</TableCell>
                  <TableCell>
                    KRAFT + {culture.derivedStats.endurance}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Hoffnung</TableCell>
                  <TableCell>MUT + {culture.derivedStats.hope}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Parade</TableCell>
                  <TableCell>VERSTAND + {culture.derivedStats.parry}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        )}
        {tab === 2 && (
          <TableContainer>
            <Table size="small">
              <TableBody>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <TableRow key={`${i}-attribute-preview`}>
                    <TableCell>
                      {(culture.skills.strength[i].favorite && (
                        <Typography
                          sx={{
                            textDecoration: "underline",
                            color: "#880000",
                            fontSize: ".6rem",
                          }}
                        >
                          {culture.skills.strength[i].name}
                        </Typography>
                      )) ||
                        culture.skills.strength[i].name}
                    </TableCell>
                    <TableCell align="right">
                      {culture.skills.strength[i].value}
                    </TableCell>
                    <TableCell>
                      {(culture.skills.heart[i].favorite && (
                        <Typography
                          sx={{
                            textDecoration: "underline",
                            color: "#880000",
                            fontSize: ".6rem",
                          }}
                        >
                          {culture.skills.heart[i].name}
                        </Typography>
                      )) ||
                        culture.skills.heart[i].name}
                    </TableCell>
                    <TableCell align="right">
                      {culture.skills.heart[i].value}
                    </TableCell>
                    <TableCell>
                      {(culture.skills.wits[i].favorite && (
                        <Typography
                          sx={{
                            textDecoration: "underline",
                            color: "#880000",
                            fontSize: ".6rem",
                          }}
                        >
                          {culture.skills.wits[i].name}
                        </Typography>
                      )) ||
                        culture.skills.wits[i].name}
                    </TableCell>
                    <TableCell align="right">
                      {culture.skills.wits[i].value}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
        {tab === 3 && (
          <TableContainer>
            <Table size="small">
              <TableBody>
                {culture.combatProficiencies.map((item) => (
                  <TableRow key={`${item.name}-combat`}>
                    <TableCell>
                      {(item.allowedTypes !== undefined && (
                        <Stack
                          direction="row"
                          spacing={0.5}
                          sx={{ alignItems: "center" }}
                        >
                          {item.allowedTypes
                            .filter(
                              (capability) =>
                                !isCombatProficiencyLocked(
                                  capability,
                                  item.value,
                                ),
                            )
                            .map((capability, index) => (
                              <Fragment key={capability}>
                                {index > 0 && <Typography>ODER</Typography>}
                                <Chip
                                  size="small"
                                  label={capability}
                                  color="primary"
                                  variant={
                                    isCombatProficiencySelected(
                                      capability,
                                      item.value,
                                    )
                                      ? "filled"
                                      : "outlined"
                                  }
                                  onClick={() =>
                                    handleCombatProficiencySelection(
                                      capability,
                                      item.value,
                                    )
                                  }
                                />
                              </Fragment>
                            ))}
                        </Stack>
                      )) || (
                        <Stack
                          direction="row"
                          spacing={0.5}
                          sx={{ alignItems: "center" }}
                        >
                          <Typography>{item.name}:</Typography>
                          {selectableCombatCapabilities
                            .filter(
                              (capability) =>
                                !isCombatProficiencyLocked(
                                  capability,
                                  item.value,
                                ),
                            )
                            .map((capability) => (
                              <Chip
                                key={capability}
                                size="small"
                                label={capability}
                                color="primary"
                                variant={
                                  isCombatProficiencySelected(
                                    capability,
                                    item.value,
                                  )
                                    ? "filled"
                                    : "outlined"
                                }
                                onClick={() =>
                                  handleCombatProficiencySelection(
                                    capability,
                                    item.value,
                                  )
                                }
                              />
                            ))}
                        </Stack>
                      )}
                    </TableCell>
                    <TableCell align="center">{item.value}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
        {tab === 4 && (
          <>
            <Typography variant="body1" sx={{ marginBottom: 1 }}>
              Wähle zwei aus den folgenden Merkmalen:
            </Typography>
            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{ flexWrap: "wrap", marginTop: 1 }}
            >
              {culture.distinctiveFeatures.features.map((item) => (
                <Tooltip
                  key={`${item.name}-distinctive`}
                  title={item.description}
                >
                  <Chip
                    label={item.name}
                    aria-pressed={selectedFeatures.includes(item.name)}
                    size="small"
                    color="primary"
                    variant={
                      selectedFeatures.includes(item.name)
                        ? "filled"
                        : "outlined"
                    }
                    onClick={() => handleFeatureSelection(item.name)}
                  />
                </Tooltip>
              ))}
            </Stack>
          </>
        )}
      </CardContent>
    </Card>
  );
}
