import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import TextInput from "./TextInput";
const meta = {
  title: "Charakterbogen/TextInput",
  parameters: {
    docs: {
      description: {
        component:
          "Einfaches Textfeld im Stil des Charakterbogens. Die Story zeigt einen vorgegebenen, gesperrten Namen. Die Komponente besitzt derzeit keinen Callback zum Speichern von Eingaben.",
      },
    },
  },
  argTypes: {
    label: { description: "Beschriftung des Felds." },
    value: { description: "Vorgegebener Feldinhalt." },
    disabled: { description: "Sperrt das Eingabefeld." },
    type: { description: "HTML-Eingabetyp; standardmäßig text." },
  },

  component: TextInput,
  args: { label: "Name", value: "Alaric", disabled: true },
} satisfies Meta<typeof TextInput>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Name" })).toBeDisabled();
  },
};
