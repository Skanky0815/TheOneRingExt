import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { CssBaseline } from "@mui/material";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PluginThemeProvider } from "./plugin/PluginThemeProvider";
import { EditorApp } from "./editor/EditorApp";
import "./App.css";

const client = new QueryClient();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PluginThemeProvider>
      <CssBaseline />
      <QueryClientProvider client={client}>
        <EditorApp drafts />
      </QueryClientProvider>
    </PluginThemeProvider>
  </StrictMode>,
);
