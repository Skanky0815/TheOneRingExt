import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import WitsBox from "./WitsBox";
import { withSheet } from "../../storybook/decorators";
export default {
  title: "Charakterbogen/WitsBox",
  parameters: {
    docs: {
      description: {
        component:
          "Zeigt Verstand, den daraus angezeigten Schwellenwert und Parade. Änderungen an Verstand werden an den Charakterbogen-Kontext übergeben; die Story speichert keine Serverdaten.",
      },
    },
  },

  component: WitsBox,
  decorators: [withSheet],
} satisfies Meta<typeof WitsBox>;
export const Default: StoryObj<typeof WitsBox> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("heading", { name: "verstand" }),
    ).toBeVisible();
  },
};
