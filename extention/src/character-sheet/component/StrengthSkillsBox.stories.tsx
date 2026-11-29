import {
  sheetArgs,
  sheetArgTypes,
  type SheetStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { StrengthSkillsBox } from "./StrengthSkillsBox";
import { withSheet } from "../../storybook/decorators";
export default {
  title: "Charakterbogen/StrengthSkillsBox",
  parameters: {
    docs: {
      description: {
        component:
          "Die Kraft-Fertigkeiten des Beispielhelden mit ihren Werten und Markierungen. Ein Klick auf einen Fertigkeitsnamen fordert eine Probe über den Charakterbogen-Kontext an.",
      },
    },
  },

  component: StrengthSkillsBox,
  argTypes: sheetArgTypes,
  args: sheetArgs,
  decorators: [withSheet],
} satisfies Meta<SheetStoryArgs<typeof StrengthSkillsBox>>;
export const Default: StoryObj<SheetStoryArgs<typeof StrengthSkillsBox>> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    ).toBeVisible();
  },
};
