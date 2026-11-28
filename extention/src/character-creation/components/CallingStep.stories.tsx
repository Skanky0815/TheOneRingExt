import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { PREPARED_CALLINGS } from "../../assets/PreparedCallings";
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
    await expect(canvas.getAllByText("Noch nicht verfügbar")).toHaveLength(4);
    for (const calling of PREPARED_CALLINGS) {
      const heading = canvas.getByRole("heading", { name: calling.name });
      await expect(heading).toBeVisible();
      const card = within(heading.closest(".MuiCard-root") as HTMLElement);
      await expect(card.getByText(calling.description)).toBeVisible();
      await expect(card.getByRole("alert")).toHaveTextContent("Schattenpfad");
      await expect(card.queryByRole("button")).not.toBeInTheDocument();
      await expect(card.queryByRole("tab")).not.toBeInTheDocument();
      await userEvent.click(heading);
      await expect(
        canvas.getByRole("button", { name: "weiter" }),
      ).toBeDisabled();
    }
  },
};
