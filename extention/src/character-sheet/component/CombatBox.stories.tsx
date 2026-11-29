import {
  sheetArgs,
  sheetArgTypes,
  type SheetStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import CombatBox from "./CombatBox";
import { withSheet } from "../../storybook/decorators";
export default {
  title: "Charakterbogen/CombatBox",
  parameters: {
    docs: {
      description: {
        component:
          "Übersicht der Kampffähigkeiten und ihrer Werte. Die Kästchen dienen hier ausschließlich zur Anzeige und lassen sich nicht verändern.",
      },
    },
  },

  component: CombatBox,
  argTypes: sheetArgTypes,
  args: sheetArgs,
  decorators: [withSheet],
} satisfies Meta<SheetStoryArgs<typeof CombatBox>>;
export const Default: StoryObj<SheetStoryArgs<typeof CombatBox>> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("heading", { name: "kampffähigkeiten" }),
    ).toBeVisible();
  },
};
