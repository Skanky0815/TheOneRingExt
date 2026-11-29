import {
  sheetArgs,
  sheetArgTypes,
  type SheetStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { HeartSkillsBox } from "./HeartSkillsBox";
import { withSheet } from "../../storybook/decorators";
export default {
  title: "Charakterbogen/HeartSkillsBox",
  parameters: {
    docs: {
      description: {
        component:
          "Die Mut-Fertigkeiten des Beispielhelden mit ihren Werten und Markierungen. Die benötigten Charakterdaten stammen in dieser Story aus einem vorbereiteten Kontext.",
      },
    },
  },

  component: HeartSkillsBox,
  argTypes: sheetArgTypes,
  args: sheetArgs,
  decorators: [withSheet],
} satisfies Meta<SheetStoryArgs<typeof HeartSkillsBox>>;
export const Default: StoryObj<SheetStoryArgs<typeof HeartSkillsBox>> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("button", { name: "Auftreten" }),
    ).toBeVisible();
  },
};
