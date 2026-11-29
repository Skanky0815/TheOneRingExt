import {
  Title,
  Description,
  Primary,
  Controls,
} from "@storybook/addon-docs/blocks";
import { OwlbearContextProvider } from "../src/context/OwlbearContext";
import type { Preview } from "@storybook/react-vite";
import { create } from "storybook/theming";
import { CssBaseline, Box } from "@mui/material";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { PluginThemeProvider } from "../src/plugin/PluginThemeProvider";
import { NavigationContextProvider } from "../src/context/NavigationContext";
import { resetStore } from "../src/storybook/characterStore";
import { resetObr } from "../src/storybook/obr";

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    options: {
      storySort: {
        order: [
          "Abläufe",
          "Charaktererstellung",
          [
            "Ablauf",
            "Schritte",
            [
              "Kultur",
              "Berufung",
              "Erfahrung",
              "Ausrüstung",
              "Belohnung und Vorteil",
              "Gönner",
              "Persönlichkeit",
            ],
            "Komponenten",
            ["Kulturkarte", "Berufungskarte", "Gönnerkarte", "Navigation"],
            "Illustrationen",
            "Tests",
          ],
          "Charakterbogen",
          "Komponenten",
          "Helden",
        ],
      },
    },
    layout: "padded",
    controls: { expanded: true, exclude: /^on[A-Z]/ },
    docs: {
      page: () => (
        <>
          <Title />
          <Description />
          <Primary />
          <Controls />
        </>
      ),
      theme: create({
        base: "light",
        appBg: "#ece1b8",
        appContentBg: "#ece1b8",
        appPreviewBg: "#ece1b8",
        textColor: "#2e2424",
        colorPrimary: "#880000",
        colorSecondary: "#2f5233",
      }),
    },
  },
  beforeEach() {
    resetStore();
    resetObr();
  },
  decorators: [
    function Providers(Story) {
      const [client] = useState(
        () =>
          new QueryClient({
            defaultOptions: {
              queries: { retry: false, gcTime: 0 },
              mutations: { retry: false },
            },
          }),
      );
      return (
        <OwlbearContextProvider>
          <QueryClientProvider client={client}>
            <PluginThemeProvider>
              <CssBaseline />
              <NavigationContextProvider>
                <Box sx={{ p: 2 }}>
                  <Story />
                </Box>
              </NavigationContextProvider>
            </PluginThemeProvider>
          </QueryClientProvider>
        </OwlbearContextProvider>
      );
    },
  ],
};
export default preview;
