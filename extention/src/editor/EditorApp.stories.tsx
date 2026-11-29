import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, spyOn, userEvent, waitFor, within } from "storybook/test";
import { EditorApp } from "./EditorApp";
import { createEditorRepository } from "./repository";
import { createIndexedDbStore } from "../storage/indexedDb";
import { character, culture } from "../storybook/fixtures";
import { selectCulture, selectCalling } from "../storybook/interactions";
import obr from "../storybook/obr";

const database = "tor-editor-storybook-tests";
const store = createEditorRepository(createIndexedDbStore(database));
const meta = {
  title: "Abläufe/Eigenständiger Charaktereditor",
  component: EditorApp,
  args: { store, initialRoute: "" },
  beforeEach: async () => {
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.deleteDatabase(database);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      request.onblocked = () =>
        reject(new Error("Editor-Testdatenbank ist blockiert."));
    });
    await store.create(character);
  },
  parameters: {
    controls: { disable: true },
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Eigenständige Single Page mit echter IndexedDB, gemeinsamer Erstellung, JSON-Austausch und lokalen Editoransichten. Kein Owlbear-Spielraum erforderlich.",
      },
    },
  },
} satisfies Meta<typeof EditorApp>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Helden: Story = {};
export const BearbeitenUndImportieren: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = within(
      await canvas.findByRole("article", { name: character.name }),
    );
    await userEvent.click(card.getByRole("button", { name: "Bearbeiten" }));
    const name = await canvas.findByRole("textbox", { name: "Name" });
    expect(
      canvas.queryByRole("button", { name: "Token platzieren" }),
    ).not.toBeInTheDocument();
    expect(
      canvas.queryByRole("button", { name: "Charakterbogen schließen" }),
    ).not.toBeInTheDocument();
    await userEvent.clear(name);
    await userEvent.type(name, "Editorheld");
    await userEvent.click(
      canvas.getByRole("button", { name: "Namen speichern" }),
    );
    await waitFor(async () =>
      expect((await store.list())[0].name).toBe("Editorheld"),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: /Porträtaktionen für Editorheld/ }),
      ).toBeEnabled(),
    );
    await expect(
      canvas.queryByRole("button", { name: "Held auswählen" }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      canvas.getByRole("button", { name: /Porträtaktionen/ }),
    );
    const body = within(canvasElement.ownerDocument.body);
    await expect(
      body.queryByText("Tokenbild auswählen"),
    ).not.toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(canvas.getByRole("button", { name: "Meine Helden" }));
    const file = new File([await store.exportJSON()], "held.json", {
      type: "application/json",
    });
    await userEvent.upload(canvas.getByLabelText("JSON importieren"), file);
    await canvas.findByText("1 Helden als neue Kopien importiert.");
    await waitFor(() => expect(canvas.getAllByRole("article")).toHaveLength(2));
    await expect(obr.broadcast.sendMessage).not.toHaveBeenCalled();
    await expect(obr.popover.open).not.toHaveBeenCalled();
  },
};
export const VollstaendigeErstellung: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: "Neuen Helden erstellen" }),
    );
    const next = async () => {
      await waitFor(() =>
        expect(
          canvas.getAllByRole("button", {
            name: /^(weiter|Charakter speichern)$/,
          }),
        ).toHaveLength(1),
      );
      await userEvent.click(
        canvas.getByRole("button", { name: /^(weiter|Charakter speichern)$/ }),
      );
    };
    await userEvent.click(
      canvas.getByRole("button", { name: `${culture.name} auswählen` }),
    );
    const choices = within(
      await within(canvasElement.ownerDocument.body).findByRole("dialog"),
    );
    await userEvent.click(
      choices.getByRole("button", { name: "Attributreihe auswürfeln" }),
    );
    await expect(choices.getByRole("status")).toHaveTextContent(/W6: [1-6]/);
    await expect(obr.broadcast.sendMessage).not.toHaveBeenCalled();
    await selectCulture(canvasElement);
    await next();
    await canvas.findByRole("heading", { name: "Berufungen" });
    await selectCalling(canvasElement);
    await next();
    await canvas.findByRole("heading", { name: "Bisherige Erfahrung" });
    const skill = Object.values(culture.skills)
      .flat()
      .find((item) => item.value === 0)!;
    within(canvas.getByText(skill.name, { exact: true }).parentElement!)
      .getByRole("radio", { name: "4 Stars" })
      .focus();
    await userEvent.keyboard("[Space]");
    await next();
    await canvas.findByRole("heading", { name: "Anfängliche Ausrüstung" });
    await userEvent.click(
      canvas.getByRole("button", { name: "Schwert auswählen" }),
    );
    await next();
    await canvas.findByRole("heading", { name: "Anfangsbelohnung" });
    await userEvent.click(
      canvas.getByRole("button", { name: "Scharf (Weapon)" }),
    );
    await userEvent.click(
      await canvas.findByRole("button", { name: "Schwert" }),
    );
    await next();
    await canvas.findByRole("heading", { name: "Gönner" });
    await userEvent.click(
      canvas.getByRole("button", { name: "Bilbo Beutlin" }),
    );
    await userEvent.type(
      canvas.getByRole("spinbutton", { name: "Gemeinschaft ohne Gönnerbonus" }),
      "4",
    );
    await next();
    await userEvent.type(
      await canvas.findByRole("textbox", { name: "Name" }),
      "Standaloneheld",
    );
    await userEvent.keyboard("{Enter}");
    expect(
      canvas.getByRole("heading", { name: "Persönlichkeit" }),
    ).toBeVisible();
    expect(
      (await store.list()).some((hero) => hero.name === "Standaloneheld"),
    ).toBe(false);
    await userEvent.click(
      canvas.getByRole("button", { name: "Weiblich auswählen" }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Weiblich auswählen" }),
      ).toHaveAttribute("aria-pressed", "true"),
    );
    await next();
    await canvas.findByText("Held lokal gespeichert.");
    await canvas.findByRole("heading", { name: "Held bearbeiten" });
    await waitFor(async () =>
      expect(
        (await store.list()).find((hero) => hero.name === "Standaloneheld")
          ?.roomId,
      ).toBeNull(),
    );
    expect(
      (await store.list()).find((hero) => hero.name === "Standaloneheld")
        ?.portrait?.dataUrl,
    ).toMatch(/^data:image\/png;base64,/);
    await expect(obr.broadcast.sendMessage).not.toHaveBeenCalled();
    await expect(obr.popover.close).not.toHaveBeenCalled();
    await expect(obr.notification.show).not.toHaveBeenCalled();
  },
};
export const Rechtliches: Story = {
  globals: { viewport: { value: "mobileEditor", isRotated: false } },
  parameters: {
    viewport: {
      options: {
        mobileEditor: {
          name: "Mobil (390 × 844)",
          styles: { width: "390px", height: "844px" },
          type: "mobile",
        },
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const openLegal = async (name: string) => {
      const link = canvas.getByRole("link", { name });
      link.scrollIntoView({ block: "end", behavior: "instant" });
      await userEvent.click(link);
      await waitFor(() => {
        expect(canvas.getByRole("main")).toHaveFocus();
        const bounds = canvas
          .getByRole("heading", { name })
          .getBoundingClientRect();
        expect(bounds.top).toBeGreaterThanOrEqual(-1);
        expect(bounds.bottom).toBeLessThan(
          canvasElement.ownerDocument.defaultView!.innerHeight,
        );
      });
    };
    expect(canvasElement.ownerDocument.defaultView!.innerWidth).toBe(390);
    await openLegal("Impressum");
    await expect(
      canvas.getByRole("heading", { name: "Impressum" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: "rico-schulz@web.de" }),
    ).toHaveAttribute("href", "mailto:rico-schulz@web.de");
    await openLegal("Datenschutz");
    await expect(
      canvas.getByRole("heading", { name: "Datenschutz" }),
    ).toBeVisible();
    await openLegal("Bild- und Rechtehinweise");
    await expect(
      canvas.getByRole("heading", { name: "KI-generierte Illustrationen" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: "Middle-earth Enterprises" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("heading", { name: "Schriftart Aniron" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("link", {
        name: "Aniron: vollständiges Originalarchiv mit Lizenzhinweisen",
      }),
    ).toHaveAttribute(
      "href",
      `${import.meta.env.BASE_URL}licenses/aniron-original.zip`,
    );
    await expect(
      canvas.getByRole("link", {
        name: "Aniron: Originalbeschreibung und Lizenzhinweise von Pete Klassen",
      }),
    ).toHaveAttribute(
      "href",
      "https://www.thehutt.de/tolkien/fonts/aniron/liesmich.html",
    );
  },
};
export const Speicherfehler: Story = {
  args: {
    store: {
      ...store,
      list: async () => {
        throw new Error("Speicher nicht verfügbar.");
      },
    },
  },
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByRole("alert"),
    ).toHaveTextContent("Speicher nicht verfügbar.");
  },
};

export const UngespeicherteAenderungen: Story = {
  name: "Ungespeicherte Änderungen bewahren",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const confirmation = spyOn(window, "confirm").mockReturnValue(false);
    try {
      const card = within(
        await canvas.findByRole("article", { name: character.name }),
      );
      await userEvent.click(card.getByRole("button", { name: "Bearbeiten" }));
      const name = await canvas.findByRole("textbox", { name: "Name" });
      await userEvent.clear(name);
      await userEvent.type(name, "Ungespeicherter Name");
      const leave = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(leave);
      expect(leave.defaultPrevented).toBe(true);
      await userEvent.click(
        canvas.getByRole("button", { name: "Meine Helden" }),
      );
      expect(confirmation).toHaveBeenCalledWith(
        "Ungespeicherte Änderungen verwerfen?",
      );
      expect(name).toHaveValue("Ungespeicherter Name");
      confirmation.mockReturnValue(true);
      await userEvent.click(
        canvas.getByRole("button", { name: "Meine Helden" }),
      );
      await canvas.findByRole("article", { name: character.name });
      expect((await store.list())[0].name).toBe(character.name);
      const clean = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(clean);
      expect(clean.defaultPrevented).toBe(false);

      const savedCard = within(
        canvas.getByRole("article", { name: character.name }),
      );
      await userEvent.click(
        savedCard.getByRole("button", { name: "Bearbeiten" }),
      );
      const hope = await canvas.findByRole("spinbutton", {
        name: "Aktuelle Hoffnung",
      });
      await userEvent.clear(hope);
      await userEvent.type(hope, "11");
      confirmation.mockClear().mockReturnValue(false);
      await userEvent.click(
        canvas.getByRole("button", { name: "Meine Helden" }),
      );
      expect(confirmation).toHaveBeenCalledOnce();
      expect(hope).toHaveValue(11);
      await userEvent.click(
        canvas.getByRole("button", { name: "Aktuelle Werte speichern" }),
      );
      await waitFor(async () =>
        expect((await store.list())[0].sheet.currentStats.hope).toBe(11),
      );
      await waitFor(() => {
        const saved = new Event("beforeunload", { cancelable: true });
        window.dispatchEvent(saved);
        expect(saved.defaultPrevented).toBe(false);
      });
      confirmation.mockClear();
      await userEvent.click(
        canvas.getByRole("button", { name: "Meine Helden" }),
      );
      await canvas.findByRole("article", { name: character.name });
      expect(confirmation).not.toHaveBeenCalled();
    } finally {
      confirmation.mockRestore();
    }
  },
};

export const ErstellungsentwurfBewahren: Story = {
  name: "Charakterentwurf beim Abbrechen bewahren",
  args: { initialRoute: "create" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const confirmation = spyOn(window, "confirm").mockReturnValue(false);
    try {
      await selectCulture(canvasElement);
      await userEvent.click(canvas.getByRole("button", { name: "abbrechen" }));
      expect(confirmation).toHaveBeenCalledWith(
        "Ungespeicherte Änderungen verwerfen?",
      );
      expect(
        canvas.getByRole("heading", { name: "Heldenhafte Kulturen" }),
      ).toBeVisible();
      confirmation.mockReturnValue(true);
      await userEvent.click(canvas.getByRole("button", { name: "abbrechen" }));
      await canvas.findByRole("article", { name: character.name });
      expect(await store.list()).toHaveLength(1);
    } finally {
      confirmation.mockRestore();
    }
  },
};
