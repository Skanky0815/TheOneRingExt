import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { CssBaseline } from "@mui/material";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { OwlbearContextProvider } from "./context/OwlbearContext";
import { PluginThemeProvider } from "./plugin/PluginThemeProvider";
import { MonsterTokenInfo } from "./monsters/MonsterTokenInfo";
import "./App.css";

const client = new QueryClient();
let tokenId = "";
try {
  tokenId = decodeURIComponent(window.location.hash.slice(1));
} catch {
  /* Invalid link shows an empty-state message. */
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <OwlbearContextProvider>
      <PluginThemeProvider>
        <CssBaseline />
        <QueryClientProvider client={client}>
          <MonsterTokenInfo tokenId={tokenId} />
        </QueryClientProvider>
      </PluginThemeProvider>
    </OwlbearContextProvider>
  </StrictMode>,
);
