import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import Characters from "./Characters";
import { resetStore, requests } from "../storybook/characterStore";
import { character } from "../storybook/fixtures";
import obr from "../storybook/obr";
const meta = {
  title: "Abläufe/Heldenübersicht",
  parameters: {
    docs: {
      description: {
        component:
          "Heldenübersicht mit aktivem Charakter, Attributen und Aktionen zum Erstellen, Wechseln und Löschen. Aktive Helden werden gegen Löschen geschützt. Alle Änderungen betreffen ausschließlich die lokale Beispieldatenliste.",
      },
    },
  },

  component: Characters,
} satisfies Meta<typeof Characters>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Populated: Story = {
  parameters: {
    docs: {
      description: {
        story: "Heldenübersicht mit Alaric als aktivem Charakter.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    await expect(
      (
        await within(canvasElement).findAllByRole("heading", { name: "Alaric" })
      )[0],
    ).toBeVisible();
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
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(input, new File([
      serializeCharacters([{ ...character, name: "Importierter Held" }]),
    ], "held.json", { type: "application/json" }));
    await expect(await canvas.findByRole("heading", { name: "Importierter Held" })).toBeVisible();
    await expect(canvas.getByText("1 Charaktere als neue Kopien importiert.")).toBeVisible();
    await expect(requests.find(r => r.method === "import")?.data).toEqual([
      expect.objectContaining({ id: expect.not.stringMatching(character.id), roomId: null }),
    ]);
  },
};
export const InvalidBackup: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findAllByRole("heading", { name: "Alaric" });
    await userEvent.upload(canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!,
      new File(["{"], "fehler.json", { type: "application/json" }));
    await expect(await canvas.findByText("Die Datei enthält kein gültiges JSON.")).toBeVisible();
    await expect(requests.some(r => r.method === "import")).toBe(false);
    await expect(canvas.getAllByRole("heading", { name: "Alaric" })).toHaveLength(2);
  },
};
export const StorageUnavailable: Story = {
  beforeEach: async () => {
    const { failStore } = await import("../storybook/characterStore");
    failStore(new Error("Lokaler Speicher nicht verfügbar."));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("Lokaler Speicher nicht verfügbar.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Erneut versuchen" })).toBeVisible();
  },
};
