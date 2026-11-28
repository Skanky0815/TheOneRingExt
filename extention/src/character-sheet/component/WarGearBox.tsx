import { Box, Button, Stack, Tooltip, Typography } from "@mui/material";
import useCharacterSheet from "../hook/useCharacterSheet.ts";
import { Fragment, useState } from "react";
import type { Weapon } from "../context/CharacterSheetContext.tsx";
import { Add as AddIcon } from "@mui/icons-material";

interface WeaponRowProps {
  weapon: Weapon;
  onClick: (weapon: Weapon) => Promise<void>;
}

function WeaponRow({ weapon, onClick }: WeaponRowProps) {
  const [loading, setLoading] = useState(false);

  function handleAttack() {
    setLoading(true);
    onClick(weapon).then(() => {
      setLoading(false);
    });
  }

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "bottom" }}>
      <Box sx={{ borderBottom: "solid 1px #2e2424", width: 0.61 }}>
        {(weapon.description && (
          <Tooltip title={weapon.description}>
            <Button
              fullWidth
              loading={loading}
              size="small"
              sx={{ justifyContent: "left" }}
              onClick={handleAttack}
            >
              {weapon.name}
            </Button>
          </Tooltip>
        )) || (
          <Button
            fullWidth
            loading={loading}
            size="small"
            sx={{ justifyContent: "left" }}
            onClick={handleAttack}
          >
            {weapon.name}
          </Button>
        )}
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

function EmptyWeaponRow() {
  function handleAddWeapon() {
    console.debug("TODO: Show weapon selection dialog");
  }

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "bottom" }}>
      <Box
        sx={{
          borderBottom: "solid 1px #2e2424",
          width: 0.61,
        }}
      >
        <Button fullWidth size="small" onClick={handleAddWeapon}>
          <AddIcon />
        </Button>
      </Box>
      <Box sx={{ borderBottom: "solid 1px #2e2424", width: 0.13 }} />
      <Box sx={{ borderBottom: "solid 1px #2e2424", width: 0.13 }} />
      <Box sx={{ borderBottom: "solid 1px #2e2424", width: 0.13 }} />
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
      {[0, 1, 2, 3].map((i) => (
        <Fragment key={i}>
          {(character?.sheet.weapons[i] && (
            <WeaponRow
              weapon={character.sheet.weapons[i]}
              onClick={attackCheck}
            />
          )) || <EmptyWeaponRow />}
        </Fragment>
      ))}
    </Stack>
  );
}
