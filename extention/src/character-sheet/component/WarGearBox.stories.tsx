import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import WarGearBox from "./WarGearBox";
import { withSheet } from "../../storybook/decorators";
export default {
  title: "Charakterbogen/WarGearBox",
  parameters: {
    docs: {
      description: {
        component:
          "Waffenübersicht mit Schaden, Verletzung und Belastung. Die Waffenschaltflächen rufen den Angriff-Callback auf. Das Hinzufügen über die Plus-Schaltflächen und die eigentliche Angriffsabwicklung sind derzeit noch nicht umgesetzt.",
      },
    },
  },

  component: WarGearBox,
  decorators: [withSheet],
} satisfies Meta<typeof WarGearBox>;
export const Default: StoryObj<typeof WarGearBox> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText("kriegswerkzeug"),
    ).toBeVisible();
  },
};
