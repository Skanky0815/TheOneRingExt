import { Box, Button, Stack, Tooltip, Typography } from "@mui/material";
import useCharacterSheet from "../hook/useCharacterSheet.ts";
import { useState } from "react";
import type { Weapon } from "../context/CharacterSheetContext.tsx";
import EquipmentManager from "../equipment/EquipmentManager";
import { useStandalone } from "../../context/StandaloneContext";

interface WeaponRowProps {
  weapon: Weapon;
  status?: string;
  onClick: (weapon: Weapon) => Promise<void>;
}

function WeaponRow({ weapon, onClick, status }: WeaponRowProps) {
  const standalone = useStandalone();
  const [loading, setLoading] = useState(false);

  function handleAttack() {
    setLoading(true);
    onClick(weapon).then(() => setLoading(false));
  }

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "bottom" }}>
      <Box sx={{ borderBottom: "solid 1px #2e2424", width: 0.61 }}>
        {(weapon.description && (
          <Tooltip title={weapon.description}>
            <span style={{ display: "block", width: "100%" }}>
              <Button
                fullWidth
                disabled={standalone}
                loading={loading}
                size="small"
                sx={{ justifyContent: "left" }}
                onClick={handleAttack}
              >
                {weapon.name}
              </Button>
            </span>
          </Tooltip>
        )) || (
          <Button
            fullWidth
            disabled={standalone}
            loading={loading}
            size="small"
            sx={{ justifyContent: "left" }}
            onClick={handleAttack}
          >
            {weapon.name}
          </Button>
        )}
        {status && <Typography variant="caption">{status}</Typography>}
      </Box>
      <Box sx={{ borderBottom: "solid 1px #2e2424", width: 0.13 }}>
        <Typography align="right">{weapon.damage}</Typography>
      </Box>
      <Box sx={{ borderBottom: "solid 1px #2e2424", width: 0.13 }}>
        <Typography align="right">{weapon.injury || "-"}</Typography>
      </Box>
      <Box sx={{ borderBottom: "solid 1px #2e2424", width: 0.13 }}>
        <Typography align="right">{weapon.load || "-"}</Typography>
      </Box>
    </Stack>
  );
}

export default function WarGearBox() {
  const { character, attackCheck } = useCharacterSheet();

  return (
    <Stack sx={{ textAlign: "center", alignItems: "stretch" }}>
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: "bottom", justifyContent: "space-between" }}
      >
        <Typography sx={{ width: 0.61, textAlign: "left" }} variant="h4">
          kriegswerkzeug
        </Typography>
        <Tooltip title="Schaden">
          <Typography sx={{ width: 0.13, textAlign: "right" }} variant="body2">
            Sch.
          </Typography>
        </Tooltip>
        <Tooltip title="Verletzung">
          <Typography sx={{ width: 0.13, textAlign: "right" }} variant="body2">
            Verl.
          </Typography>
        </Tooltip>
        <Tooltip title="Belastung">
          <Typography sx={{ width: 0.13, textAlign: "right" }} variant="body2">
            Bel.
          </Typography>
        </Tooltip>
      </Stack>
      {character?.sheet.weapons.map((weapon, index) => {
        const item = character.sheet.inventory?.items.filter(
          (item) => item.location === "carried" && item.gear.type === "Weapon",
        )[index];
        return (
          <WeaponRow
            key={item?.id ?? index}
            weapon={weapon}
            onClick={attackCheck}
            status={
              item
                ? character.sheet.inventory?.activeWeaponId === item.id
                  ? item.hands === 1
                    ? "Einhändig geführt"
                    : "Zweihändig geführt"
                  : "Mitgeführt"
                : undefined
            }
          />
        );
      })}
      <EquipmentManager key={character?.id} label="Waffen verwalten" />
    </Stack>
  );
}
