import {
  sheetArgs,
  sheetArgTypes,
  type SheetStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import StrengthBox from "./StrengthBox";
import { withSheet } from "../../storybook/decorators";
export default {
  title: "Charakterbogen/StrengthBox",
  parameters: {
    docs: {
      description: {
        component:
          "Zeigt Kraft, den daraus angezeigten Schwellenwert und Ausdauer. Änderungen an Kraft werden an den Charakterbogen-Kontext übergeben; die Story verwendet dafür einen protokollierten Callback.",
      },
    },
  },

  component: StrengthBox,
  argTypes: sheetArgTypes,
  args: sheetArgs,
  decorators: [withSheet],
} satisfies Meta<SheetStoryArgs<typeof StrengthBox>>;
export const Default: StoryObj<SheetStoryArgs<typeof StrengthBox>> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("heading", { name: "kraft" }),
    ).toBeVisible();
  },
};
