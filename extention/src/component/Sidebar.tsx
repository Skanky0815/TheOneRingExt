import { Box, Tab, Tabs, useMediaQuery, useTheme } from "@mui/material";
import {
  Person as PersonIcon,
  Group as GroupIcon,
  EditNote as EditNoteIcon,
  Pets as MonsterIcon,
} from "@mui/icons-material";
import useNavigation from "../hook/useNavigation.ts";
import type { Site } from "../context/NavigationContext.tsx";

export default function Sidebar({
  canManageMonsters = false,
}: {
  canManageMonsters?: boolean;
}) {
  const { currentSite, setCurrentSite } = useNavigation();
  const vertical = useMediaQuery(useTheme().breakpoints.up("sm"));

  return (
    <Box sx={{ display: "flex", minWidth: 0, flexShrink: 0 }}>
      <Tabs
        orientation={vertical ? "vertical" : "horizontal"}
        variant="scrollable"
        scrollButtons="auto"
        value={
          currentSite === "monsters" && !canManageMonsters
            ? "sheet"
            : currentSite
        }
        onChange={(_, value: Site) => setCurrentSite(value)}
        sx={{
          width: "100%",
          borderRight: vertical ? 1 : 0,
          borderBottom: vertical ? 0 : 1,
          borderColor: "divider",
        }}
      >
        <Tab icon={<PersonIcon />} value="sheet" label="Charakter" />
        <Tab icon={<EditNoteIcon />} value="notes" label="Notizen" />
        <Tab icon={<GroupIcon />} value="characters" label="Charaktere" />
        {canManageMonsters && (
          <Tab icon={<MonsterIcon />} value="monsters" label="Monster" />
        )}
      </Tabs>
    </Box>
  );
}
