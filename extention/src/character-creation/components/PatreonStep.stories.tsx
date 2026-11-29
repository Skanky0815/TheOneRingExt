import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { PatreonStep } from "./PatreonStep";
import { withCreation } from "../../storybook/decorators";
import { PREPARED_PATRONS } from "../../assets/PreparedPatrons";
const meta = {
  title: "Charaktererstellung/Schritte/Gönner",
  id: "charaktererstellung-schritte-patreonstep",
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
  name: "Interaktiv",
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Gönner" })).toBeVisible();
    expect(canvas.getByText(/Breeblut: \+1 pro Mensch aus Bree/)).toBeVisible();
    await expect(canvas.getByRole("button", { name: "weiter" })).toBeDisabled();
    await expect(canvas.getAllByText("Noch nicht verfügbar")).toHaveLength(
      PREPARED_PATRONS.length,
    );
    for (const patron of PREPARED_PATRONS) {
      const heading = canvas.getByRole("heading", { name: patron.name });
      const card = within(heading.closest(".MuiCard-root") as HTMLElement);
      await expect(card.getByText(patron.sourceBook)).toBeVisible();
      await expect(card.queryByRole("button")).not.toBeInTheDocument();
      await userEvent.click(heading);
      await expect(
        canvas.getByRole("button", { name: "weiter" }),
      ).toBeDisabled();
    }
    await userEvent.click(
      canvas.getByRole("button", { name: "Gandalf der Graue" }),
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
