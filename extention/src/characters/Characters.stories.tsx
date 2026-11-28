import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import Characters from "./Characters";
import { resetApi, requests } from "../storybook/client";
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
  beforeEach: () => resetApi([]),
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
    resetApi([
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
