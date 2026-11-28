import { Box, Tab, Tabs } from "@mui/material";
import {
  Person as PersonIcon,
  Group as GroupIcon,
  EditNote as EditNoteIcon,
} from "@mui/icons-material";
import useNavigation from "../hook/useNavigation.ts";
import type { Site } from "../context/NavigationContext.tsx";

export default function Sidebar() {
  const { currentSite, setCurrentSite } = useNavigation();

  return (
    <Box sx={{ display: "flex" }}>
      <Tabs
        orientation="vertical"
        value={currentSite}
        onChange={(_, value: Site) => setCurrentSite(value)}
        sx={{ borderRight: 1, borderColor: "divider" }}
      >
        <Tab icon={<PersonIcon />} value="sheet" label="Charakter" />
        <Tab icon={<EditNoteIcon />} value="notes" label="Notizen" />
        <Tab icon={<GroupIcon />} value="characters" label="Charaktere" />
      </Tabs>
    </Box>
  );
}
