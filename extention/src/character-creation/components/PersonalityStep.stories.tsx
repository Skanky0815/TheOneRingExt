import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within, userEvent } from "storybook/test";
import { PersonalityStep } from "./PersonalityStep";
import { withCreation } from "../../storybook/decorators";
const meta = {
  title: "Charaktererstellung/Schritte/PersonalityStep",
  parameters: {
    docs: {
      description: {
        component:
          "Erfasst Namen und optionales Porträt des Helden. Der Upload sitzt beim Namen und schneidet das Bild für den Token rund zu. Der Name bleibt beim Zurückgehen erhalten. Ein leerer Name ist nicht zulässig; Speicherfehler werden im Schritt angezeigt.",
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

  component: PersonalityStep,
  decorators: [withCreation],
  args: { onNext: fn(), onBack: fn() },
} satisfies Meta<typeof PersonalityStep>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "Persönlichkeit" }),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "weiter" })).toBeDisabled();
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Name" }),
      "Alaric",
    );
    await userEvent.click(canvas.getByRole("button", { name: "weiter" }));
    await expect(args.onNext).toHaveBeenCalled();
  },
};
