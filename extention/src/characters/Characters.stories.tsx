import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Title,
  Description,
  Primary,
  Controls,
} from "@storybook/addon-docs/blocks";
import { expect, userEvent, waitFor, within } from "storybook/test";
import Characters from "./Characters";
import { resetStore, requests } from "../storybook/characterStore";
import { character } from "../storybook/fixtures";
import obr from "../storybook/obr";
import { libraryPortrait } from "../storybook/portraitFixture";
const meta = {
  title: "Abläufe/Heldenübersicht",
  parameters: {
    controls: { disable: true },
    docs: {
      // Each preview owns its mock store/SDK; error and empty stories must not
      // overwrite the data shown by the other examples on the Docs page.
      story: { inline: false, height: "720px" },
      page: () => (
        <>
          <Title />
          <Description />
          <Primary />
          <Controls />
        </>
      ),
      description: {
        component:
          "Heldenübersicht mit aktivem Charakter, Attributen und Aktionen zum Erstellen, Wechseln und Löschen. Aktive Helden werden gegen Löschen geschützt. Die Vorschau zeigt zwei Heldenkarten samt Porträtmenü. Alle Änderungen betreffen ausschließlich die lokale Beispieldatenliste. Leere Liste, Speicherfehler und Interaktionstests sind als einzelne Stories in der Seitenleiste verfügbar.",
      },
    },
  },

  component: Characters,
} satisfies Meta<typeof Characters>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Populated: Story = {
  beforeEach: async () => {
    const portrait = await libraryPortrait(
      character.sheet.culture,
      character.sheet.calling,
    );
    resetStore([
      { ...character, portrait },
      { ...character, portrait, id: "other-hero", roomId: null, name: "Balin" },
    ]);
  },
  parameters: {
    docs: {
      description: {
        story:
          "Zwei Heldenkarten mit Alaric als aktivem Charakter und Balin zur Auswahl. Beide Beispielhelden besitzen ein zu ihrer Kultur und Berufung passendes Porträt aus der Sammlung.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    await expect(
      (
        await within(canvasElement).findAllByRole("heading", { name: "Alaric" })
      )[0],
    ).toBeVisible();
    const canvas = within(canvasElement);
    expect(
      await canvas.findByRole("img", { name: "Porträt von Alaric" }),
    ).toBeVisible();
    expect(
      await canvas.findByRole("img", { name: "Porträt von Balin" }),
    ).toBeVisible();
    expect(await canvas.findByRole("heading", { name: "Balin" })).toBeVisible();
    expect(
      canvas.getByRole("button", { name: "Held Alaric auswählen" }),
    ).toBeVisible();
    expect(
      canvas.getByRole("button", { name: "Held Balin auswählen" }),
    ).toBeVisible();
    const actions = canvas.getByRole("group", {
      name: "Porträtaktionen für Alaric",
    });
    expect(
      within(actions).getByRole("button", {
        name: "Porträtaktionen für Alaric öffnen",
      }),
    ).toBeVisible();
    expect(canvas.queryByText(/Beim Porträt-Upload/)).not.toBeInTheDocument();
    const portraitButton = within(actions).getByRole("button", {
      name: "Porträtaktionen für Alaric öffnen",
    });
    await userEvent.hover(portraitButton);
    expect(
      await within(canvasElement.ownerDocument.body).findByRole("tooltip"),
    ).toHaveTextContent("Tokenbild auswählen");
    await userEvent.unhover(portraitButton);
    expect(
      canvas.queryByRole("button", {
        name: "Held Alaric auswählen und platzieren",
      }),
    ).not.toBeInTheDocument();
  },
};
export const Empty: Story = {
  parameters: {
    docs: {
      description: {
        story: "Leere Heldenliste mit Einstieg in die Charaktererstellung.",
      },
    },
  },
  beforeEach: () => resetStore([]),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole("button", { name: "Neuen Charakter erstellen" }),
    ).toBeVisible();
    await expect(
      canvas.queryByRole("heading", { name: "Alaric" }),
    ).not.toBeInTheDocument();
  },
};
export const ProtectActive: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Versucht, den aktiven Helden zu löschen. Der Test erwartet eine Fehlermeldung und keinen Löschrequest.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findAllByRole("heading", { name: "Alaric" });
    await userEvent.click(
      canvas.getByRole("button", { name: "Den Charaker für immer löschen" }),
    );
    await expect(obr.notification.show).toHaveBeenCalledWith(
      "Du kannst nicht deinen aktiven Charakter löschen",
      "ERROR",
    );
    await expect(requests.some((r) => r.method === "delete")).toBe(false);
  },
};
export const DeleteInactive: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Löscht den inaktiven Beispielhelden Balin und prüft, dass seine Karte verschwindet.",
      },
    },
  },
  beforeEach: () =>
    resetStore([
      character,
      { ...character, id: "other-hero", roomId: null, name: "Balin" },
    ]),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const heading = await canvas.findByRole("heading", { name: "Balin" });
    const card = within(heading.closest(".MuiCard-root") as HTMLElement);
    await userEvent.click(
      card.getByRole("button", { name: "Den Charaker für immer löschen" }),
    );
    await waitFor(() =>
      expect(
        canvas.queryByRole("heading", { name: "Balin" }),
      ).not.toBeInTheDocument(),
    );
    await expect(requests).toContainEqual({
      method: "delete",
      url: "/characters/other-hero",
      data: undefined,
    });
  },
};

export const ImportBackup: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findAllByRole("heading", { name: "Alaric" });
    const { serializeCharacters } = await import("../storage/transfer");
    const input =
      canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(
      input,
      new File(
        [serializeCharacters([{ ...character, name: "Importierter Held" }])],
        "held.json",
        { type: "application/json" },
      ),
    );
    await expect(
      await canvas.findByRole("heading", { name: "Importierter Held" }),
    ).toBeVisible();
    await expect(
      canvas.getByText("1 Charaktere als neue Kopien importiert."),
    ).toBeVisible();
    await expect(requests.find((r) => r.method === "import")?.data).toEqual([
      expect.objectContaining({
        id: expect.not.stringMatching(character.id),
        roomId: null,
      }),
    ]);
    await waitFor(
      () =>
        expect(
          canvas.queryByText("1 Charaktere als neue Kopien importiert."),
        ).not.toBeInTheDocument(),
      { timeout: 8000 },
    );
  },
};
export const InvalidBackup: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findAllByRole("heading", { name: "Alaric" });
    await userEvent.upload(
      canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!,
      new File(["{"], "fehler.json", { type: "application/json" }),
    );
    await expect(
      await canvas.findByText("Die Datei enthält kein gültiges JSON."),
    ).toBeVisible();
    await expect(requests.some((r) => r.method === "import")).toBe(false);
    await expect(
      canvas.getAllByRole("heading", { name: "Alaric" }),
    ).toHaveLength(2);
  },
};
export const StorageUnavailable: Story = {
  beforeEach: async () => {
    const { failStore } = await import("../storybook/characterStore");
    failStore(new Error("Lokaler Speicher nicht verfügbar."));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByText("Lokaler Speicher nicht verfügbar."),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Erneut versuchen" }),
    ).toBeVisible();
  },
};

export const PortraitAndToken: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const { portraitFile } = await import("../storybook/portraitFixture");
    await canvas.findAllByRole("heading", { name: "Alaric" });
    await userEvent.upload(
      canvas.getByLabelText("Porträt für Alaric hochladen"),
      await portraitFile(),
    );
    await waitFor(() =>
      expect(
        canvas.getAllByRole("img", { name: "Porträt von Alaric" }),
      ).toHaveLength(1),
    );
    await userEvent.click(
      canvas.getByRole("button", {
        name: "Held Alaric auswählen",
      }),
    );
    // Hero selection must never open a picker, including for unlinked portraits.
    await canvas.findByText(/Bitte beim Porträt zuerst in Owlbear speichern/);
    expect(obr.assets.downloadImages).not.toHaveBeenCalled();
    expect(obr.assets.uploadImages).toHaveBeenCalledTimes(1);
    await userEvent.click(
      canvas.getByRole("button", { name: "Porträtaktionen für Alaric öffnen" }),
    );
    await userEvent.click(
      await within(canvasElement.ownerDocument.body).findByRole("menuitem", {
        name: "Tokenbild auswählen",
      }),
    );
    await canvas.findByText(/Die Owlbear-Bildauswahl wurde abgebrochen/);
    expect(obr.scene.items.addItems).not.toHaveBeenCalled();
    const { roundPortrait, portraitBlob } =
      await import("../portraits/portrait");
    const portrait = await roundPortrait(await portraitFile());
    const { spyOn } = await import("storybook/test");
    const original = window.fetch;
    const fetchMock = spyOn(window, "fetch").mockImplementation(
      (input, init) =>
        String(input) === "https://example.test/token.png"
          ? Promise.resolve(new Response(portraitBlob(portrait)))
          : original(input, init),
    );
    obr.assets.downloadImages.mockImplementation(async () => [
      {
        name: "Vom Spieler umbenannt.png",
        image: {
          url: "https://example.test/token.png",
          mime: "image/png",
          width: 1024,
          height: 1024,
        },
      },
    ]);
    try {
      await userEvent.click(
        canvas.getByRole("button", {
          name: "Porträtaktionen für Alaric öffnen",
        }),
      );
      await userEvent.click(
        await within(canvasElement.ownerDocument.body).findByRole("menuitem", {
          name: "Tokenbild auswählen",
        }),
      );
      await canvas.findByText(/Tokenbild verknüpft/);
      await userEvent.click(
        canvas.getByRole("button", {
          name: "Held Alaric auswählen",
        }),
      );
      await canvas.findByText(
        "Held ausgewählt und Token auf dem Spielfeld bereit.",
      );
      const { sceneItems } = await import("../storybook/obr");
      expect(sceneItems).toHaveLength(1);
      const calls = obr.assets.uploadImages.mock.calls.length;
      await userEvent.click(
        canvas.getByRole("button", {
          name: "Held Alaric auswählen",
        }),
      );
      await waitFor(() =>
        expect(obr.scene.items.updateItems).toHaveBeenCalledTimes(1),
      );
      expect(obr.scene.items.addItems).toHaveBeenCalledTimes(1);
      expect(obr.assets.uploadImages).toHaveBeenCalledTimes(calls);
      expect(obr.assets.downloadImages).toHaveBeenCalledTimes(2);
      await userEvent.click(
        canvas.getByRole("button", {
          name: "Porträtaktionen für Alaric öffnen",
        }),
      );
      const menu = within(
        await within(canvasElement.ownerDocument.body).findByRole("menu"),
      );
      await menu.findByRole("menuitem", { name: "Löschen" });
      await waitFor(() =>
        expect(
          menu.getAllByRole("menuitem").map((item) => item.textContent),
        ).toEqual(["Porträt auswählen", "Ersetzen", "Löschen"]),
      );
      await waitFor(() =>
        expect(menu.getByRole("menuitem", { name: "Ersetzen" })).toBeVisible(),
      );
      expect(
        menu.queryByRole("menuitem", { name: "Tokenbild auswählen" }),
      ).not.toBeInTheDocument();
      await userEvent.click(menu.getByRole("menuitem", { name: "Löschen" }));
      await waitFor(() =>
        expect(
          canvas.queryByRole("img", { name: "Porträt von Alaric" }),
        ).not.toBeInTheDocument(),
      );
      // Alle Importwege müssen denselben zurücksetzbaren Storybook-Cache nutzen.
      const { resetTokenAssets } = await import("../storybook/tokenAssetCache");
      const { getPortraitAsset } = await import("../portraits/portraitAsset");
      resetTokenAssets();
      await expect(getPortraitAsset(portrait)).rejects.toThrow(
        "Bitte beim Porträt zuerst in Owlbear speichern",
      );
    } finally {
      fetchMock.mockRestore();
    }
  },
};
export const TokenWithoutPortrait: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", {
        name: "Held Alaric auswählen",
      }),
    );
    await canvas.findByText(
      "Held ausgewählt und Token auf dem Spielfeld bereit.",
    );
    await userEvent.click(
      canvas.getByRole("button", {
        name: "Held Alaric über Porträt auswählen",
      }),
    );
    await waitFor(() =>
      expect(obr.scene.items.updateItems).toHaveBeenCalledTimes(1),
    );
    expect(obr.scene.items.addItems).toHaveBeenCalledTimes(1);
  },
};
export const NoReadyScene: Story = {
  beforeEach: () => {
    obr.scene.isReady.mockResolvedValue(false);
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", {
        name: "Held Alaric auswählen",
      }),
    );
    await canvas.findByText(/Held ist ausgewählt.*Szene/);
    expect(obr.scene.items.addItems).not.toHaveBeenCalled();
  },
};

export const InvalidPortraitBackup: Story = {
  play: async ({ canvasElement }) => {
    const { roundPortrait } = await import("../portraits/portrait");
    const { portraitFile } = await import("../storybook/portraitFixture");
    const { serializeCharacters } = await import("../storage/transfer");
    const portrait = await roundPortrait(await portraitFile());
    const backup = JSON.parse(
      serializeCharacters([
        { ...character, portrait },
        { ...character, id: "bad", portrait },
      ]),
    );
    const bytes = Uint8Array.from(atob(portrait.dataUrl.slice(22)), (v) =>
      v.charCodeAt(0),
    );
    bytes.fill(0, 33);
    backup.characters[1].portrait.dataUrl =
      "data:image/png;base64," + btoa(String.fromCharCode(...bytes));
    const canvas = within(canvasElement);
    await canvas.findAllByRole("heading", { name: "Alaric" });
    await userEvent.upload(
      canvas.getByLabelText("JSON importieren"),
      new File([JSON.stringify(backup)], "ungueltig.json", {
        type: "application/json",
      }),
    );
    await canvas.findByText("Das Bild konnte nicht gelesen werden.");
    expect(requests.some((request) => request.method === "import")).toBe(false);
  },
};

export const UnversionierterCharakter: Story = {
  beforeEach: () => resetStore([{ ...character, dataVersion: undefined }]),
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByText(/Unversionierter Charakter:/),
    ).toBeVisible();
    await expect(
      within(canvasElement).getByRole("button", {
        name: `Held ${character.name} auswählen`,
      }),
    ).toBeEnabled();
  },
};
