import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { WitsSkillsBox } from "./WitsSkillsBox";
import { withSheet } from "../../storybook/decorators";
export default {
  title: "Charakterbogen/WitsSkillsBox",
  parameters: {
    docs: {
      description: {
        component:
          "Die Verstand-Fertigkeiten des Beispielhelden mit ihren Werten und Markierungen. Die benötigten Charakterdaten stammen in dieser Story aus einem vorbereiteten Kontext.",
      },
    },
  },

  component: WitsSkillsBox,
  decorators: [withSheet],
} satisfies Meta<typeof WitsSkillsBox>;
export const Default: StoryObj<typeof WitsSkillsBox> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("button", { name: "Erkunden" }),
    ).toBeVisible();
  },
};
