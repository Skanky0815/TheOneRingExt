import "./App.css";
import Sheet from "./character-sheet/Sheet.tsx";
import Container from "@mui/material/Container";
import { Box, Stack, Typography } from "@mui/material";
import Sidebar from "./component/Sidebar.tsx";
import useNavigation from "./hook/useNavigation.ts";
import { CharacterSheetProvider } from "./character-sheet/context/CharacterSheetContext.tsx";
import Characters from "./characters/Characters.tsx";
import { Monsters } from "./monsters/Monsters";
import { useMonsterAccess } from "./monsters/useMonsterAccess";
import { ExtensionPageHeader } from "./component/ExtensionPageHeader";
import { RollPresentationProvider } from "./character-sheet/roll/RollPresentation";
export { EXTENSION_ID as ID } from "./libs/extension";

export default function App() {
  const { currentSite } = useNavigation();
  const access = useMonsterAccess();
  const canManageMonsters = !access.error && access.data?.role === "GM";
  const visibleSite =
    currentSite === "monsters" && !canManageMonsters ? "sheet" : currentSite;

  return (
    <RollPresentationProvider>
      <Container disableGutters sx={{ overflowX: "hidden" }}>
        <Stack direction={{ xs: "column", sm: "row" }}>
          <Sidebar canManageMonsters={canManageMonsters} />
          <Box sx={{ flexGrow: 1, minWidth: 0, p: 2 }}>
            {visibleSite === "sheet" && (
              <CharacterSheetProvider>
                <Sheet />
              </CharacterSheetProvider>
            )}
            {visibleSite === "notes" && (
              <Box>
                <ExtensionPageHeader title="Notizen" />
                <Typography variant="body1">Coming Soon...</Typography>
              </Box>
            )}
            {visibleSite === "characters" && <Characters />}
            {visibleSite === "monsters" && <Monsters />}
          </Box>
        </Stack>
      </Container>
    </RollPresentationProvider>
  );
}
