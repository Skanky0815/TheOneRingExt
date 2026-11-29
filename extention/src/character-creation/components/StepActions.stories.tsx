import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { StepActions } from "./StepActions";
const meta = {
  title: "Charaktererstellung/Komponenten/Navigation",
  id: "charaktererstellung-stepactions",
  parameters: {
    docs: {
      description: {
        component:
          "Gemeinsame Aktionsleiste der Erstellungsschritte. „weiter“ ruft `onNext` auf und kann gesperrt werden. „abbrechen“ ruft `onBack` auf; der übergeordnete Ablauf entscheidet, ob damit zurückgegangen oder geschlossen wird.",
      },
    },
  },
  argTypes: {
    onNext: { description: "Aktion beim Fortsetzen." },
    onBack: { description: "Aktion für Zurückgehen oder Schließen." },
    nextDisabled: { description: "Sperrt die Schaltfläche „weiter“." },
    nextAction: {
      control: "select",
      options: ["continue", "save"],
      description: "Fortsetzen oder den Charakter ausdrücklich speichern.",
    },
  },

  component: StepActions,
  args: {
    onNext: fn(),
    onBack: fn(),
    nextDisabled: false,
    backDisabled: false,
    nextAction: "continue",
  },
} satisfies Meta<typeof StepActions>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Enabled: Story = {
  name: "Freigegeben",
  parameters: {
    docs: {
      description: {
        story: "Beide Schaltflächen lösen ihren jeweiligen Callback aus.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", {
        name: args.nextAction === "save" ? "Charakter speichern" : "weiter",
      }),
    );
    await expect(args.onNext).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole("button", { name: "abbrechen" }));
    await expect(args.onBack).toHaveBeenCalledOnce();
  },
};
export const Disabled: Story = {
  name: "Gesperrt",
  parameters: {
    docs: {
      description: {
        story:
          "Der nächste Schritt ist gesperrt; onNext wird nicht ausgeführt.",
      },
    },
  },
  args: { nextDisabled: true },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole("button", {
      name: args.nextAction === "save" ? "Charakter speichern" : "weiter",
    });
    await expect(button).toBeDisabled();
    await expect(args.onNext).not.toHaveBeenCalled();
  },
};
