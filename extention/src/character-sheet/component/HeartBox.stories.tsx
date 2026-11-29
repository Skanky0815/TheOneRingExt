import {
  sheetArgs,
  sheetArgTypes,
  type SheetStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import HeartBox from "./HeartBox";
import { withSheet } from "../../storybook/decorators";
export default {
  title: "Charakterbogen/HeartBox",
  parameters: {
    docs: {
      description: {
        component:
          "Zeigt Mut, den daraus angezeigten Schwellenwert und Hoffnung. Änderungen an Mut werden an den Charakterbogen-Kontext übergeben; die Story speichert keine Serverdaten.",
      },
    },
  },

  component: HeartBox,
  argTypes: sheetArgTypes,
  args: sheetArgs,
  decorators: [withSheet],
} satisfies Meta<SheetStoryArgs<typeof HeartBox>>;
export const Default: StoryObj<SheetStoryArgs<typeof HeartBox>> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("heading", { name: "mut" }),
    ).toBeVisible();
  },
};
