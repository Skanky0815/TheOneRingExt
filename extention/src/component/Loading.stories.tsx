import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import Loading from "./Loading";
export default {
  title: "Komponenten/Loading",
  parameters: {
    docs: {
      description: {
        component:
          "Ladeansicht mit Ring-Logo und Ladehinweis. Sie wird angezeigt, während Charakterdaten geladen werden.",
      },
    },
  },

  component: Loading,
} satisfies Meta<typeof Loading>;
export const Default: StoryObj<typeof Loading> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("heading", { name: "Loading..." }),
    ).toBeVisible();
    await expect(
      within(canvasElement).getByRole("img", { name: "The Ring Logo" }),
    ).toBeVisible();
  },
};
