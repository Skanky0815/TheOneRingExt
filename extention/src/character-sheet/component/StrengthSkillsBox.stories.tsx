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
  decorators: [withSheet],
} satisfies Meta<typeof StrengthSkillsBox>;
export const Default: StoryObj<typeof StrengthSkillsBox> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    ).toBeVisible();
  },
};
