import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import EquipmentBox from "./EquipmentBox";
import { withSheet } from "../../storybook/decorators";
export default {
  title: "Charakterbogen/EquipmentBox",
  parameters: {
    docs: {
      description: {
        component:
          "Zeigt Rüstung, Helm und Schild mit den zugehörigen Werten und ihrer Belastung. Nicht belegte Ausrüstungsplätze bleiben als leere Zeilen sichtbar.",
      },
    },
  },

  component: EquipmentBox,
  decorators: [withSheet],
} satisfies Meta<typeof EquipmentBox>;
export const Default: StoryObj<typeof EquipmentBox> = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Rüstung")).toBeVisible();
  },
};
