import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Callings } from "../../assets/Callings";
import { PREPARED_CALLINGS } from "../../assets/PreparedCallings";
import { CallingStep } from "./CallingStep";
import { withCreation } from "../../storybook/decorators";
const meta = {
  title: "Charaktererstellung/Schritte/Berufung",
  id: "charaktererstellung-schritte-callingstep",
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
  name: "Interaktiv",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "Berufungen" }),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "weiter" })).toBeDisabled();
    await expect(canvas.queryByRole("tab")).not.toBeInTheDocument();
    await expect(canvas.queryAllByText("Noch nicht verfügbar")).toHaveLength(0);
    for (const calling of Callings)
      expect(
        canvas.getByRole("button", { name: `${calling.name} auswählen` }),
      ).toBeEnabled();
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

export const AuswahlUndWechsel: StoryObj<typeof meta> = {
  name: "Auswahl und Wechsel",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      body = within(canvasElement.ownerDocument.body);
    const open = () =>
      canvas.getByRole("button", { name: "Befehlshaber auswählen" });
    open().focus();
    await userEvent.keyboard("[Space]");
    let dialog = within(
      await body.findByRole("dialog", { name: "Befehlshaber" }),
    );
    await expect(dialog.getAllByLabelText("Pflichtbereich")).toHaveLength(1);
    await userEvent.click(dialog.getByRole("button", { name: "Ermutigen" }));
    await expect(
      dialog.getByRole("button", { name: "Befehlshaber übernehmen" }),
    ).toBeDisabled();
    await userEvent.click(dialog.getByRole("button", { name: "Abbrechen" }));
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await userEvent.click(open());
    dialog = within(await body.findByRole("dialog"));
    await expect(
      dialog.getByRole("button", { name: "Ermutigen" }),
    ).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(dialog.getByRole("button", { name: "Ermutigen" }));
    await userEvent.click(dialog.getByRole("button", { name: "Kriegskunst" }));
    await userEvent.click(
      dialog.getByRole("button", { name: "Befehlshaber übernehmen" }),
    );
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await expect(open()).toHaveAttribute("aria-pressed", "true");
    await expect(within(open()).getByText("Ausgewählt")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Bote auswählen" }),
    );
    await body.findByRole("dialog", { name: "Bote" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await expect(open()).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByRole("button", { name: "weiter" })).toBeEnabled();
  },
};

export const Popup: StoryObj<typeof meta> = {
  name: "Auswahl im Popup",
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", {
        name: "Befehlshaber auswählen",
      }),
    );
    const dialog = await within(canvasElement.ownerDocument.body).findByRole(
      "dialog",
      { name: "Befehlshaber" },
    );
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(
      within(dialog).getByRole("button", { name: "Befehlshaber übernehmen" }),
    ).toBeDisabled();
  },
};
