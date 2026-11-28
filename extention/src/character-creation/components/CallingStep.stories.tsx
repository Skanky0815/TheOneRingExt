import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { CallingStep } from "./CallingStep";
import { withCreation } from "../../storybook/decorators";
const meta = {
  title: "Charaktererstellung/Schritte/CallingStep",
  parameters: {
    docs: {
      description: {
        component:
          "Auswahl einer Berufung und ihrer bevorzugten Fertigkeiten. Erst nach dem Übernehmen einer vollständig vorbereiteten Berufung wird „weiter“ freigegeben.",
      },
    },
  },
  argTypes: {
    onNext: { description: "Setzt den übergeordneten Erstellungsablauf fort." },
    onBack: {
      description:
        "Kehrt zum vorherigen Schritt zurück oder schließt die Erstellung.",
    },
  },

  component: CallingStep,
  decorators: [withCreation],
  args: { onNext: fn(), onBack: fn() },
} satisfies Meta<typeof CallingStep>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "Berufungen" }),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "weiter" })).toBeDisabled();
  },
};
