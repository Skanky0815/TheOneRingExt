import { OwlbearContextProvider } from "./context/OwlbearContext";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { PluginThemeProvider } from "./plugin/PluginThemeProvider.tsx";
import { CssBaseline } from "@mui/material";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NavigationContextProvider } from "./context/NavigationContext.tsx";

const client = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <OwlbearContextProvider>
      <PluginThemeProvider>
        <QueryClientProvider client={client}>
          <CssBaseline />
          <NavigationContextProvider>
            <App />
          </NavigationContextProvider>
        </QueryClientProvider>
      </PluginThemeProvider>
    </OwlbearContextProvider>
  </StrictMode>,
);
