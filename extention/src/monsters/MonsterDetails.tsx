import type { ReactNode } from "react";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import { SelectionIllustration } from "../character-creation/components/SelectionIllustration";
import type { Monster } from "./catalog";

export function MonsterDetails({
  monster,
  isGameMaster,
  titleId,
  action,
}: {
  monster: Monster;
  isGameMaster: boolean;
  titleId?: string;
  action?: ReactNode;
}) {
  const stats = [
    ["Ausdauer", monster.stats.endurance],
    ["Macht", monster.stats.might],
    ["Hass", monster.stats.hate],
    ["Parade", monster.stats.parry === null ? "–" : `+${monster.stats.parry}`],
    ["Rüstung", monster.stats.armour],
  ];
  const heading = (
    <CardHeader
      sx={{ p: { xs: 1, sm: 2 }, gap: 1 }}
      title={monster.name}
      subheader={monster.description}
      action={
        (isGameMaster || action) && (
          <Stack spacing={0.5} sx={{ alignItems: "center" }}>
            {action}
            {isGameMaster && (
              <Box component="dl" sx={{ m: 0 }}>
                <MonsterStat
                  label="Attributsstufe"
                  value={monster.stats.attribute}
                  large
                />
              </Box>
            )}
          </Stack>
        )
      }
      slotProps={{
        action: { sx: { m: 0 } },
        title: {
          id: titleId,
          variant: "h2",
          component: "h2",
          sx: { overflowWrap: "anywhere" },
        },
        content: { sx: { minWidth: 0 } },
        subheader: {
          component: "p",
          variant: "body1",
          sx: { mt: 1, color: "text.primary" },
        },
      }}
    />
  );
  const illustration = (
    <SelectionIllustration
      src={monster.ambience}
      alt={monster.ambienceAlt}
      fit="cover"
      loading="eager"
    />
  );
  return (
    <Card variant="outlined" sx={{ width: "100%", maxWidth: 560, mx: "auto" }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "80px minmax(0, 1fr)",
            sm: "minmax(80px, min(35%, 180px)) minmax(0, 1fr)",
          },
          alignItems: "start",
        }}
      >
        <Box sx={{ minWidth: 0 }}>{illustration}</Box>
        <Box sx={{ minWidth: 0 }}>{heading}</Box>
      </Box>
      {isGameMaster && (
        <CardContent>
          <Stack spacing={2}>
            <>
              <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{ flexWrap: "wrap" }}
              >
                {monster.traits.map((trait) => (
                  <Chip key={trait} label={trait} size="small" />
                ))}
              </Stack>
              <Box
                component="dl"
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
                  gap: 1,
                  m: 0,
                }}
              >
                {stats.map(([label, value]) => (
                  <MonsterStat
                    key={label}
                    label={String(label)}
                    value={value}
                  />
                ))}
              </Box>
              <Typography variant="h3" component="h3">
                Kampffähigkeiten
              </Typography>
              <Stack spacing={2}>
                {monster.attacks.map((attack) => (
                  <Typography key={attack.name}>
                    <Box component="strong">{attack.name}:</Box> Rang{" "}
                    {attack.rank} · Waffenwerte: {attack.values}
                    {attack.note ? ` · ${attack.note}` : ""}
                  </Typography>
                ))}
              </Stack>
              <Divider />
              <Typography variant="h3" component="h3">
                Grausame Fähigkeiten
              </Typography>
              <Stack spacing={2}>
                {monster.abilities.map((ability) => (
                  <Typography key={ability.name}>
                    <Box component="strong">
                      {ability.name}
                      {ability.optional ? " · optional" : ""}:
                    </Box>{" "}
                    {ability.description}
                  </Typography>
                ))}
              </Stack>
            </>
          </Stack>
        </CardContent>
      )}
    </Card>
  );
}

function MonsterStat({
  label,
  value,
  large = false,
}: {
  label: string;
  value: string | number;
  large?: boolean;
}) {
  return (
    <Box
      sx={{
        textAlign: "center",
        minWidth: 0,
        ...(large ? { gridColumn: "1 / -1" } : {}),
      }}
    >
      <Typography
        component="dt"
        variant="caption"
        sx={{
          fontSize: large ? { xs: "0.5rem", sm: "0.65rem" } : "0.55rem",
          whiteSpace: "nowrap",
          fontWeight: 700,
          color: "secondary.main",
        }}
      >
        {label}
      </Typography>
      <Box
        component="dd"
        sx={{
          m: 0,
          mx: "auto",
          mt: 0.5,
          width: large ? { xs: 56, sm: 72 } : 44,
          height: large ? { xs: 56, sm: 72 } : 44,
          position: "relative",
          display: "grid",
          placeItems: "center",
          "&::before": {
            content: '""',
            position: "absolute",
            width: large ? { xs: 36, sm: 46 } : 28,
            height: large ? { xs: 36, sm: 46 } : 28,
            border: "1px solid",
            borderColor: "secondary.main",
            transform: "rotate(45deg)",
          },
        }}
      >
        <Typography
          component="span"
          variant="h2"
          sx={{ fontSize: large ? "1.4rem" : "1rem", fontWeight: 700 }}
        >
          {value}
        </Typography>
      </Box>
    </Box>
  );
}
