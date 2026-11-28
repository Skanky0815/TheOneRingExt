import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { PatreonStep } from "./PatreonStep";
import { withCreation } from "../../storybook/decorators";
const meta = {
  title: "Charaktererstellung/Schritte/PatreonStep",
  parameters: {
    docs: {
      description: {
        component:
          "Vorgesehener Schritt für die Wahl eines Gönners. Aktuell enthält er nur die Überschrift und die Navigation; Auswahl und Speicherung eines Gönners sind noch nicht umgesetzt.",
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

  component: PatreonStep,
  decorators: [withCreation],
  args: { onNext: fn(), onBack: fn() },
} satisfies Meta<typeof PatreonStep>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Gönner" })).toBeVisible();
  },
};
