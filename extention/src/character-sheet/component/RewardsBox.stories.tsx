import {
  sheetArgs,
  sheetArgTypes,
  type SheetStoryArgs,
} from "../../storybook/decorators";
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
  argTypes: sheetArgTypes,
  args: sheetArgs,
  decorators: [withSheet],
} satisfies Meta<SheetStoryArgs<typeof RewardsBox>>;
export const Default: StoryObj<SheetStoryArgs<typeof RewardsBox>> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("heading", { name: "belohnungen" }),
    ).toBeVisible();
  },
};
