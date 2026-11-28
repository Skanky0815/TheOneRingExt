import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { PatreonStep } from "./PatreonStep";
import { withCreation } from "../../storybook/decorators";
const meta = {
  title: "Charaktererstellung/Schritte/PatreonStep",
  parameters: {
    docs: {
      description: {
        component:
          "Wählt einen offiziellen Gönner und übernimmt den Gemeinschaftsgrundwert der Gruppe. Der Gönnerbonus wird einmalig addiert, situative Sonderwirkungen angezeigt. Die Regelangaben sind vorläufig freigegeben; ein Detailabgleich ist noch offen.",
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
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Gönner" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "weiter" })).toBeDisabled();
    await userEvent.click(
      canvas.getByRole("combobox", { name: "Gönner der Gruppe" }),
    );
    await userEvent.click(
      within(canvasElement.ownerDocument.body).getByRole("option", {
        name: "Gandalf der Graue",
      }),
    );
    await userEvent.type(
      canvas.getByRole("spinbutton", { name: "Gemeinschaft ohne Gönnerbonus" }),
      "4",
    );
    await expect(
      canvas.getByText("Gönnerbonus: +2 · Gemeinschaft gesamt: 6"),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "weiter" }));
    await expect(args.onNext).toHaveBeenCalledTimes(1);
  },
};
