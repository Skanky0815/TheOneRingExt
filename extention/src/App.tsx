import "./App.css";
import Sheet from "./character-sheet/Sheet.tsx";
import Container from "@mui/material/Container";
import { Box, Stack, Typography } from "@mui/material";
import Sidebar from "./component/Sidebar.tsx";
import useNavigation from "./hook/useNavigation.ts";
import { CharacterSheetProvider } from "./character-sheet/context/CharacterSheetContext.tsx";
import Characters from "./characters/Characters.tsx";
import OBR from "@owlbear-rodeo/sdk";
import {
  DICE_PLUS_CHANNELS,
  type IsReadyRequest,
  type IsReadyResponse,
} from "./libs/dicePlus.ts";

export const ID = "de.tutorial.the-one-ring";

async function checkDicePlusReady(): Promise<boolean> {
  const requestId = crypto.randomUUID();

  return new Promise((resolve) => {
    const unsubscribe = OBR.broadcast.onMessage(
      DICE_PLUS_CHANNELS.isReady,
      (event) => {
        const data = event.data as IsReadyResponse;

        if ("ready" in data && data.requestId === requestId) {
          unsubscribe();
          resolve(true);
        }
      },
    );

    const request: IsReadyRequest = {
      requestId,
      timestamp: Date.now(),
    };

    OBR.broadcast.sendMessage(DICE_PLUS_CHANNELS.isReady, request, {
      destination: "ALL",
    });

    setTimeout(() => {
      unsubscribe();
      resolve(false);
    }, 1000);
  });
}

export default function App() {
  const { currentSite } = useNavigation();

  OBR.onReady(() => {
    checkDicePlusReady().then((ready) => {
      if (!ready) {
        OBR.notification.show("DicePlus nicht gefunden", "ERROR");
      }
    });
  });

  return (
    <Container disableGutters sx={{ overflowX: "hidden" }}>
      <Stack direction="row">
        <Sidebar />
        <Box sx={{ flexGrow: 1, p: 2 }}>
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
        </Box>
      </Stack>
    </Container>
  );
}
