import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Text } from "./Text";
const meta = {
  title: "Charakterbogen/Text",
  parameters: {
    docs: {
      description: {
        component:
          "Beschriftete Textzeile für Angaben wie Kultur, Berufung oder Merkmale. Der Inhalt erscheint oberhalb einer Linie; die Beschriftung kann links oder rechts ausgerichtet werden.",
      },
    },
  },
  argTypes: {
    label: { description: "Beschriftung unterhalb der Textzeile." },
    content: { description: "Anzuzeigender Inhalt." },
    lablePosition: {
      control: "inline-radio",
      options: ["left", "right"],
      description:
        "Ausrichtung der Beschriftung. Der Prop-Name entspricht der bestehenden Komponente.",
    },
  },

  component: Text,
  args: { label: "Kultur", content: "Bardinger", lablePosition: "left" },
} satisfies Meta<typeof Text>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Bardinger")).toBeVisible();
  },
};
