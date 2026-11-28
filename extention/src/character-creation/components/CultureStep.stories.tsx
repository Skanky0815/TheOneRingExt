import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import CultureStep from "./CultureStep";
import { withCreation } from "../../storybook/decorators";
const meta = {
  title: "Charaktererstellung/Schritte/CultureStep",
  parameters: {
    docs: {
      description: {
        component:
          "Erster Schritt der Charaktererstellung: eine Kultur vorbereiten und anschließend ihre Karte auswählen. „weiter“ bleibt bis zur Übernahme gesperrt. Unvollständige Kulturen wie die Bardinger werden mit einem Hinweis angezeigt und sind nicht auswählbar.",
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

  component: CultureStep,
  decorators: [withCreation],
  args: { onNext: fn(), onBack: fn() },
} satisfies Meta<typeof CultureStep>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "Heldenhafte Kulturen" }),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "weiter" })).toBeDisabled();
    await expect(canvas.getByText("Noch nicht verfügbar")).toBeVisible();
  },
};
