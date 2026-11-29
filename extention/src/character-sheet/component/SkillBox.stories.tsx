import {
  sheetArgs,
  sheetArgTypes,
  type SheetStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import SkillBox from "./SkillBox";
import { withSheet } from "../../storybook/decorators";
const meta = {
  title: "Charakterbogen/SkillBox",
  parameters: {
    docs: {
      description: {
        component:
          "Fasst mehrere Fertigkeitszeilen zusammen und übergibt ihnen einen gemeinsamen Schwellenwert. Proben werden über den Charakterbogen-Kontext angefordert.",
      },
    },
  },
  argTypes: {
    ...sheetArgTypes,
    skills: { description: "Darzustellende Fertigkeiten." },
    tn: { description: "Gemeinsamer Schwellenwert für die Fertigkeitsproben." },
  },

  component: SkillBox,
  args: {
    ...sheetArgs,
    skills: [{ name: "Athletik", value: 2, favorite: false }],
    tn: 15,
  },
  decorators: [withSheet],
} satisfies Meta<SheetStoryArgs<typeof SkillBox>>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Athletik" }),
    ).toBeVisible();
  },
};
