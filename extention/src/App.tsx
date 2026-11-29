import "./App.css";
import Sheet from "./character-sheet/Sheet.tsx";
import Container from "@mui/material/Container";
import { Box, Stack, Typography } from "@mui/material";
import Sidebar from "./component/Sidebar.tsx";
import useNavigation from "./hook/useNavigation.ts";
import { CharacterSheetProvider } from "./character-sheet/context/CharacterSheetContext.tsx";
import Characters from "./characters/Characters.tsx";
import { Monsters } from "./monsters/Monsters";
import { RollPresentationProvider } from "./character-sheet/roll/RollPresentation";
export { EXTENSION_ID as ID } from "./libs/extension";

export default function App() {
  const { currentSite } = useNavigation();

  return (
    <RollPresentationProvider>
      <Container disableGutters sx={{ overflowX: "hidden" }}>
        <Stack direction={{ xs: "column", sm: "row" }}>
          <Sidebar />
          <Box sx={{ flexGrow: 1, minWidth: 0, p: 2 }}>
            {currentSite === "sheet" && (
              <CharacterSheetProvider>
                <Sheet />
              </CharacterSheetProvider>
            )}
            {currentSite === "notes" && (
              <Box>
                <Typography variant="h1" sx={{ textAlign: "center" }}>
                  Notizen
                </Typography>
                <Typography variant="body1">Coming Soon...</Typography>
              </Box>
            )}
            {currentSite === "characters" && <Characters />}
            {currentSite === "monsters" && <Monsters />}
          </Box>
        </Stack>
      </Container>
    </RollPresentationProvider>
  );
}
