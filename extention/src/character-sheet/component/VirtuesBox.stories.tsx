import {
  sheetArgs,
  sheetArgTypes,
  type SheetStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import VirtuesBox from "./VirtuesBox";
import { withSheet } from "../../storybook/decorators";
export default {
  title: "Charakterbogen/VirtuesBox",
  parameters: {
    docs: {
      description: {
        component:
          "Vorbereiteter Bereich für Vorteile. Eine Liste oder Auswahl von Vorteilen ist noch nicht umgesetzt; der angezeigte Weisheitswert ist derzeit fest vorgegeben.",
      },
    },
  },

  component: VirtuesBox,
  argTypes: sheetArgTypes,
  args: sheetArgs,
  decorators: [withSheet],
} satisfies Meta<SheetStoryArgs<typeof VirtuesBox>>;
export const Default: StoryObj<SheetStoryArgs<typeof VirtuesBox>> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("heading", { name: "vorteile" }),
    ).toBeVisible();
  },
};
