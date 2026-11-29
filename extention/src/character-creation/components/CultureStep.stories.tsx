import { selectCulture } from "../../storybook/interactions";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import CultureStep from "./CultureStep";
import { withCreation } from "../../storybook/decorators";
import { PREPARED_CULTURES } from "../../assets/PreparedCultures";
const meta = {
  title: "Charaktererstellung/Schritte/Kultur",
  id: "charaktererstellung-schritte-culturestep",
  parameters: {
    docs: {
      description: {
        component:
          "Erster Schritt der Charaktererstellung: zuerst eine Kulturkarte auswählen, danach im Popup ihre Detailentscheidungen treffen und übernehmen. „weiter“ bleibt bis zur Übernahme gesperrt. Unvollständige Vorschaukulturen werden mit einem Hinweis angezeigt und sind nicht auswählbar.",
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
  name: "Interaktiv",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "Heldenhafte Kulturen" }),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "weiter" })).toBeDisabled();
    await expect(canvas.queryByRole("tab")).not.toBeInTheDocument();
    await expect(canvas.queryByRole("checkbox")).not.toBeInTheDocument();
    await expect(
      canvas.queryByRole("button", { name: "Attributreihe auswürfeln" }),
    ).not.toBeInTheDocument();
    await expect(canvas.getAllByText("Noch nicht verfügbar")).toHaveLength(
      PREPARED_CULTURES.length,
    );
    await expect(
      canvas.getByRole("button", { name: "Bardinger auswählen" }),
    ).toBeEnabled();
    for (const culture of PREPARED_CULTURES) {
      const heading = canvas.getByRole("heading", {
        name: culture.name,
      });
      await expect(heading).toBeVisible();
      await expect(
        canvas.getByRole("img", { name: culture.name }),
      ).toBeVisible();
      await expect(canvas.getByText(culture.description)).toBeVisible();
      // Die Vorschau darf weder die Übernahme noch auswählbare Regeldaten anbieten.
      const card = within(heading.closest(".MuiCard-root") as HTMLElement);
      await expect(card.queryByRole("button")).not.toBeInTheDocument();
      await expect(card.queryByRole("tab")).not.toBeInTheDocument();
      await expect(card.getByRole("alert")).toHaveTextContent("Spielwerte");
      if (culture.sourceBook) {
        await expect(card.getByText(culture.sourceBook)).toBeVisible();
      }
    }
  },
};

export const AuswahlUndRueckkehr: StoryObj<typeof meta> = {
  name: "Auswahl und Rückkehr",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      body = within(canvasElement.ownerDocument.body);
    const open = () =>
      canvas.getByRole("button", { name: "Waldläufer des Nordens auswählen" });
    open().focus();
    await userEvent.keyboard("[Enter]");
    let dialog = within(
      await body.findByRole("dialog", { name: "Waldläufer des Nordens" }),
    );
    await expect(
      dialog.getByRole("button", { name: /Waldläufer des Nordens übernehmen/ }),
    ).toBeDisabled();
    await expect(dialog.getAllByLabelText("Pflichtbereich")).toHaveLength(4);
    await userEvent.click(dialog.getAllByRole("checkbox")[0]);
    await userEvent.click(dialog.getByRole("button", { name: "Abbrechen" }));
    await expect(canvas.getByRole("button", { name: "weiter" })).toBeDisabled();
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await userEvent.click(open());
    dialog = within(await body.findByRole("dialog"));
    await expect(dialog.getAllByRole("checkbox")[0]).not.toBeChecked();
    // The shared interaction fills the popup, checks its prerequisites and confirms.
    await selectCulture(canvasElement);
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await expect(open()).toHaveAttribute("aria-pressed", "true");
    await expect(within(open()).getByText("Ausgewählt")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "weiter" })).toBeEnabled();
  },
};

export const Popup: StoryObj<typeof meta> = {
  name: "Auswahl im Popup",
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", {
        name: "Waldläufer des Nordens auswählen",
      }),
    );
    const dialog = await within(canvasElement.ownerDocument.body).findByRole(
      "dialog",
      { name: "Waldläufer des Nordens" },
    );
    await waitFor(() => expect(dialog).toBeVisible());
    const ui = within(dialog);
    await userEvent.click(
      ui.getByRole("button", { name: "Abgeleitete Werte" }),
    );
    await expect(ui.getByRole("button", { name: /Attribute/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await userEvent.click(ui.getByRole("button", { name: /Attribute/ }));
    await expect(
      ui.getByRole("button", { name: "Abgeleitete Werte" }),
    ).toHaveAttribute("aria-expanded", "false");
    await expect(ui.getByRole("button", { name: /Attribute/ })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expect(
      within(dialog).getByRole("button", {
        name: "Waldläufer des Nordens übernehmen",
      }),
    ).toBeDisabled();
  },
};
