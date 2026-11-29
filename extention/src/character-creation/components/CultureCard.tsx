import { CulturalVirtueReference } from "../../component/CulturalVirtueReference";
import { useDraftState } from "../drafts/context";
import { CreationDetails, DetailSection } from "./CreationDetails";
import { useStandalone } from "../../context/StandaloneContext";
import { SelectionIllustration } from "./SelectionIllustration";
import type { CultureChoices } from "../helper/creationSources";
import { cultureProblems } from "../helper/validateCulture";
import { UnavailableCultureCard } from "./UnavailableCultureCard";
import {
  Alert,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Checkbox,
  Chip,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import type { Attribute, Culture } from "../../assets/Cultuers.ts";
import { Fragment, useEffect, useRef, useState } from "react";
import { Casino as DiceIcon } from "@mui/icons-material";
import { randomFace } from "../../character-sheet/roll/nativeDice";
import { presentOnBoard } from "../../character-sheet/roll/boardPresentation";
import { getPlayerScope } from "../../libs/playerScope";
import type { AttributeRoll } from "../../character-sheet/roll/rollProtocol";
import { CombatCapabilities } from "../../assets/CombatCapabilities.ts";
import type { CombatCapability } from "../../character-sheet/context/CharacterSheetContext.tsx";

type CultureCardProps = {
  open?: boolean;
  onCancel?: () => void;
  culture: Culture;
  onSelect: (
    culture: Culture,
    selectedAttributeRow: number,
    selectedFeatures: string[],
    selectedCombatCapabilities: CombatCapability[],
    bonusAttribute?: keyof Attribute,
    favoriteSkill?: string,
  ) => void;
  selected: boolean;
  initialChoices?: CultureChoices | null;
};

export function CultureCard(props: CultureCardProps) {
  const problems = cultureProblems(props.culture);
  if (problems.length) {
    return (
      <UnavailableCultureCard
        name={props.culture.name}
        description={props.culture.description}
        illustration={
          <SelectionIllustration
            src={props.culture.image}
            alt={props.culture.name}
            fit="cover"
          />
        }
        problems={problems}
      />
    );
  }
  return <AvailableCultureCard {...props} />;
}

function AvailableCultureCard({
  culture,
  onSelect,
  initialChoices,
  open,
  onCancel,
}: CultureCardProps) {
  const standalone = useStandalone();
  const [bonusAttribute, setBonusAttribute] = useDraftState<
    keyof Attribute | undefined
  >(`culture:${culture.name}:bonus`, initialChoices?.bonusAttribute);
  const [selectedAttributeRow, setSelectedAttributeRow] = useDraftState<
    number | undefined
  >(`culture:${culture.name}:row`, initialChoices?.attributeRow);
  const [rollError, setRollError] = useState<string | null>(null);
  const [attributeRoll, setAttributeRoll] = useDraftState<number | null>(
    `culture:${culture.name}:roll`,
    null,
  );
  const pendingRoll = useRef<AbortController | null>(null);
  useEffect(() => () => pendingRoll.current?.abort(), []);
  const [selectedFeatures, setSelectedFeatures] = useDraftState<string[]>(
    `culture:${culture.name}:features`,
    () => initialChoices?.features ?? [],
  );
  const [selectedFavoriteSkill, setSelectedFavoriteSkill] = useDraftState<
    string | undefined
  >(`culture:${culture.name}:favorite`, initialChoices?.favoriteSkill);
  const [selectedCombatCapabilities, setSelectedCombatCapabilities] =
    useDraftState<CombatCapability[]>(
      `culture:${culture.name}:combat`,
      () => initialChoices?.combatCapabilities ?? [],
    );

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
    pendingRoll.current?.abort();
    let value: number;
    try {
      value = randomFace(6);
    } catch {
      setRollError(
        "Die Attributreihe konnte nicht ausgewürfelt werden. Bitte erneut versuchen oder manuell auswählen.",
      );
      return;
    }
    setSelectedAttributeRow(value - 1);
    setAttributeRoll(value);
    setRollError(null);
    if (standalone) return;
    const controller = new AbortController();
    pendingRoll.current = controller;
    try {
      const roll: AttributeRoll = {
        ...getPlayerScope(),
        version: 1,
        provider: "native",
        kind: "attribute",
        visibility: "self",
        rollId: crypto.randomUUID(),
        timestamp: Date.now(),
        playerName: "Charaktererstellung",
        label: `${culture.name}: Attributreihe`,
        dice: { featDice: [], successDice: [value] },
      };
      void presentOnBoard(roll, controller.signal).catch(() => {
        if (!controller.signal.aborted)
          setRollError(
            "Die 3D-Würfel konnten nicht auf dem Spielfeld angezeigt werden. Das W6-Ergebnis und die ausgewählte Attributreihe bleiben gültig.",
          );
      });
    } catch {
      setRollError(
        "Die Spielfeldanzeige ist nicht verfügbar. Das W6-Ergebnis und die ausgewählte Attributreihe bleiben gültig.",
      );
    }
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

  const attributesComplete =
    selectedAttributeRow !== undefined &&
    (!culture.attributeBonus || Boolean(bonusAttribute));
  const featuresComplete =
    selectedFeatures.length === culture.distinctiveFeatures.limit;
  const combatComplete =
    selectedCombatCapabilities.length === culture.combatProficiencies.length;
  const favoriteComplete =
    !culture.favoriteSkillOptions ||
    culture.favoriteSkillOptions.some((name) => name === selectedFavoriteSkill);
  const isComplete =
    attributesComplete &&
    featuresComplete &&
    combatComplete &&
    favoriteComplete;

  return (
    <CreationDetails
      title={culture.name}
      open={open}
      onCancel={onCancel}
      complete={isComplete}
      onConfirm={() =>
        onSelect(
          culture,
          selectedAttributeRow!,
          selectedFeatures,
          selectedCombatCapabilities,
          bonusAttribute,
          ...(culture.favoriteSkillOptions ? [selectedFavoriteSkill] : []),
        )
      }
    >
      <DetailSection
        title="Attribute"
        required={true}
        complete={attributesComplete}
        initiallyOpen={true}
      >
        <Stack spacing={1}>
          {rollError && <Alert severity="error">{rollError}</Alert>}
          {attributeRoll !== null && (
            <Typography role="status" variant="body2">
              W6: {attributeRoll} · Attributreihe {attributeRoll}
            </Typography>
          )}
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell align="center">
                    <Tooltip title="Eine Attributereihe auswürfeln">
                      <IconButton
                        onClick={handleRandomSkill}
                        color="primary"
                        aria-label="Attributreihe auswürfeln"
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
      </DetailSection>
      <DetailSection
        title="Abgeleitete Werte"
        required={false}
        initiallyOpen={false}
      >
        <TableContainer>
          <Table size="small">
            <TableBody>
              <TableRow>
                <TableCell>Ausdauert</TableCell>
                <TableCell>KRAFT + {culture.derivedStats.endurance}</TableCell>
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
      </DetailSection>
      <DetailSection
        title="Fähigkeiten"
        required={Boolean(culture.favoriteSkillOptions)}
        complete={favoriteComplete}
        initiallyOpen={false}
      >
        {culture.favoriteSkillOptions && (
          <FormControl sx={{ mb: 2 }}>
            <FormLabel>Bevorzugte Fertigkeit (eine auswählen)</FormLabel>
            <RadioGroup
              value={selectedFavoriteSkill ?? ""}
              onChange={(event) => setSelectedFavoriteSkill(event.target.value)}
            >
              {culture.favoriteSkillOptions.map((name) => (
                <FormControlLabel
                  key={name}
                  value={name}
                  control={<Radio />}
                  label={name}
                />
              ))}
            </RadioGroup>
          </FormControl>
        )}
        <TableContainer>
          <Table size="small">
            <TableBody>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <TableRow key={`${i}-attribute-preview`}>
                  <TableCell>
                    {((culture.skills.strength[i].favorite ||
                      culture.favoriteSkillOptions?.includes(
                        culture.skills.strength[i].name,
                      )) && (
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
                    {((culture.skills.heart[i].favorite ||
                      culture.favoriteSkillOptions?.includes(
                        culture.skills.heart[i].name,
                      )) && (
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
                    {((culture.skills.wits[i].favorite ||
                      culture.favoriteSkillOptions?.includes(
                        culture.skills.wits[i].name,
                      )) && (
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
      </DetailSection>
      <DetailSection
        title="Kampffähigkeiten"
        required={true}
        complete={combatComplete}
        initiallyOpen={false}
      >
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
      </DetailSection>
      <DetailSection
        title="Einzigartige Merkmale"
        required={true}
        complete={featuresComplete}
        initiallyOpen={false}
      >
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
                    selectedFeatures.includes(item.name) ? "filled" : "outlined"
                  }
                  onClick={() => handleFeatureSelection(item.name)}
                />
              </Tooltip>
            ))}
          </Stack>
        </>
      </DetailSection>
      <DetailSection
        title="Kulturelle Vorteile"
        required={false}
        initiallyOpen={false}
      >
        <CulturalVirtueReference culture={culture.name} creation />
      </DetailSection>
    </CreationDetails>
  );
}
