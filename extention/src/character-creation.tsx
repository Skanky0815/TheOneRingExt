import { CreationDraftProvider } from "./character-creation/drafts/CreationDraftProvider";
import { OwlbearContextProvider } from "./context/OwlbearContext";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PluginThemeProvider } from "./plugin/PluginThemeProvider.tsx";
import { CssBaseline } from "@mui/material";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import CharacterCreation from "./character-creation/CharacterCreation.tsx";
import { CreateContextProvider } from "./character-creation/context/CreateContext.tsx";

const client = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <OwlbearContextProvider>
      <PluginThemeProvider>
        <QueryClientProvider client={client}>
          <CssBaseline />
          <CreationDraftProvider>
            <CreateContextProvider>
              <CharacterCreation />
            </CreateContextProvider>
          </CreationDraftProvider>
        </QueryClientProvider>
      </PluginThemeProvider>
    </OwlbearContextProvider>
  </StrictMode>,
);
