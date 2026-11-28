import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import RewardsBox from "./RewardsBox";
import { withSheet } from "../../storybook/decorators";
export default {
  title: "Charakterbogen/RewardsBox",
  parameters: {
    docs: {
      description: {
        component:
          "Bereich für die Belohnungen des Charakters. Die Liste wird aus den Charakterdaten gelesen; die angezeigte Tapferkeit ist derzeit fest auf 1 gesetzt.",
      },
    },
  },

  component: RewardsBox,
  decorators: [withSheet],
} satisfies Meta<typeof RewardsBox>;
export const Default: StoryObj<typeof RewardsBox> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("heading", { name: "belohnungen" }),
    ).toBeVisible();
  },
};
