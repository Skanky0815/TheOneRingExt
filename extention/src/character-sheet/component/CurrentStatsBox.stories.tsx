import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import CurrentStatsBox from "./CurrentStatsBox";
import { withSheet } from "../../storybook/decorators";
export default {
  title: "Charakterbogen/CurrentStatsBox",
  parameters: {
    docs: {
      description: {
        component:
          "Bereich für aktuelle Ausdauer, Hoffnung und Zustände. Die Belastung wird aus der getragenen Ausrüstung summiert. Die übrigen aktuellen Werte sind derzeit Platzhalter; Zustandsänderungen werden noch nicht gespeichert.",
      },
    },
  },

  component: CurrentStatsBox,
  decorators: [withSheet],
} satisfies Meta<typeof CurrentStatsBox>;
export const Default: StoryObj<typeof CurrentStatsBox> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText("Aktuelle Ausdauer"),
    ).toBeVisible();
  },
};
