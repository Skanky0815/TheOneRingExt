import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { fileURLToPath } from "node:url";

export default defineConfig({
  test: {
    projects: [
      { extends: "./vite.config.ts", test: { name: "unit" } },
      {
        test: {
          name: "storage",
          include: ["src/**/*.browser.ts"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      },
      {
        optimizeDeps: {
          include: [
            "storybook/theming",
            "@mui/icons-material/LockOutlined",
            "@mui/icons-material/PublicOutlined",
            "@owlbear-rodeo/sdk/lib/builders/ImageBuilder",
            "@owlbear-rodeo/sdk/lib/builders/ImageUploadBuilder",
          ],
        },
        plugins: [
          storybookTest({
            configDir: fileURLToPath(new URL("./.storybook", import.meta.url)),
          }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
