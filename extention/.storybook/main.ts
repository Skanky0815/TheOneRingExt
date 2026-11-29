import type { StorybookConfig } from "@storybook/react-vite";
import { fileURLToPath } from "node:url";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.tsx"],
  addons: ["@storybook/addon-docs", "@storybook/addon-vitest"],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
  async viteFinal(config) {
    const { mergeConfig } = await import("vite");
    return mergeConfig(config, {
      resolve: {
        alias: [
          {
            find: /^(?:\.\/tokenAssetCache|.*\/portraits\/tokenAssetCache)(?:\.ts)?$/,
            replacement: fileURLToPath(
              new URL("../src/storybook/tokenAssetCache.ts", import.meta.url),
            ),
          },
          {
            find: /^@owlbear-rodeo\/sdk$/,
            replacement: fileURLToPath(
              new URL("../src/storybook/obr.ts", import.meta.url),
            ),
          },
          {
            find: /.*\/storage\/characterStore(?:\.ts)?$/,
            replacement: fileURLToPath(
              new URL("../src/storybook/characterStore.ts", import.meta.url),
            ),
          },
        ],
      },
    });
  },
};
export default config;
