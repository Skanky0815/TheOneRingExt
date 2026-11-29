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
            "@mui/icons-material/Add",
            "@mui/icons-material/AddLocationAltOutlined",
            "@mui/icons-material/ArrowForward",
            "@mui/icons-material/Check",
            "@mui/icons-material/Close",
            "@mui/icons-material/CloudUploadOutlined",
            "@mui/icons-material/Delete",
            "@mui/icons-material/DeleteOutlined",
            "@mui/icons-material/EditOutlined",
            "@mui/icons-material/ExpandMore",
            "@mui/icons-material/FileDownloadOutlined",
            "@mui/icons-material/FileUploadOutlined",
            "@mui/icons-material/GroupsOutlined",
            "@mui/icons-material/InfoOutlined",
            "@mui/icons-material/Inventory2Outlined",
            "@mui/icons-material/LinkOutlined",
            "@mui/icons-material/LockOutlined",
            "@mui/icons-material/PersonAdd",
            "@mui/icons-material/PhotoLibraryOutlined",
            "@mui/icons-material/PortraitOutlined",
            "@mui/icons-material/PublicOutlined",
            "@mui/icons-material/Refresh",
            "@mui/icons-material/SaveOutlined",
            "@mui/icons-material/Star",
            "@mui/icons-material/StarBorder",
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
