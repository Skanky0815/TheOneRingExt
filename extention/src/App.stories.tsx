import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import App from "./App";
import obr, { changeMonsterRole } from "./storybook/obr";
export default {
  title: "Abläufe/Erweiterung",
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component:
          "Die Erweiterung mit Navigation zwischen Charakterbogen, Notizen und Heldenübersicht. Die Notizansicht ist derzeit ein Platzhalter. In Storybook werden Speicher- und Owlbear-Aufrufe lokal simuliert.",
      },
    },
  },
  component: App,
} satisfies Meta<typeof App>;
export const Navigation: StoryObj<typeof App> = {
  parameters: {
    docs: {
      description: {
        story:
          "Wechselt vom Charakterbogen zu den Notizen und zur Heldenübersicht. Die Notizansicht zeigt derzeit einen Platzhalter.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    let closed = 0;
    const closeAtTitle = async (
      title: string,
      label = "Erweiterung schließen",
    ) => {
      const heading = await canvas.findByRole("heading", {
        name: title,
      });
      const button = canvas.getByRole("button", { name: label });
      const titleBounds = heading.getBoundingClientRect();
      const closeBounds = button.getBoundingClientRect();
      expect(closeBounds.left).toBeGreaterThanOrEqual(titleBounds.right);
      expect(
        Math.abs(
          (closeBounds.top +
            closeBounds.bottom -
            titleBounds.top -
            titleBounds.bottom) /
            2,
        ),
      ).toBeLessThan(2);
      await userEvent.click(button);
      closed += 1;
      await waitFor(() =>
        expect(obr.action.close).toHaveBeenCalledTimes(closed),
      );
    };
    await expect(
      await canvas.findByRole("heading", { name: "Alaric" }),
    ).toBeVisible();
    await closeAtTitle("Alaric", "Charakterbogen schließen");
    await userEvent.click(canvas.getByRole("tab", { name: "Notizen" }));
    await expect(
      canvas.getByRole("heading", { name: "Notizen" }),
    ).toBeVisible();
    await closeAtTitle("Notizen");
    await userEvent.click(canvas.getByRole("tab", { name: "Charaktere" }));
    await expect(
      await canvas.findByRole("heading", { name: "Character Auswahl" }),
    ).toBeVisible();
    await closeAtTitle("Character Auswahl");
    await userEvent.click(canvas.getByRole("tab", { name: "Monster" }));
    await expect(
      canvas.getByRole("heading", { name: "Ork-Soldat" }),
    ).toBeVisible();
    await closeAtTitle("Monster");
  },
};

export const Schliessfehler: StoryObj<typeof App> = {
  beforeEach: () => {
    obr.action.close.mockRejectedValueOnce(
      new Error("Fenster konnte nicht geschlossen werden."),
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("heading", { name: "Alaric" });
    const close = canvas.getByRole("button", {
      name: "Charakterbogen schließen",
    });
    await userEvent.click(close);
    expect(await canvas.findByRole("alert")).toHaveTextContent(
      "Fenster konnte nicht geschlossen werden.",
    );
    await userEvent.click(close);
    await waitFor(() => expect(obr.action.close).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(canvas.queryByRole("alert")).not.toBeInTheDocument(),
    );
  },
};

export const MonsterlisteNurFuerSpielleitung: StoryObj<typeof App> = {
  beforeEach: () => changeMonsterRole("PLAYER"),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("heading", { name: "Alaric" });
    expect(
      canvas.queryByRole("tab", { name: "Monster" }),
    ).not.toBeInTheDocument();
    changeMonsterRole("GM");
    await userEvent.click(await canvas.findByRole("tab", { name: "Monster" }));
    const soldier = within(
      await canvas.findByRole("article", { name: "Ork-Soldat" }),
    );
    await userEvent.click(soldier.getByRole("button", { name: "Info" }));
    const page = within(canvasElement.ownerDocument.body);
    await page.findByRole("dialog");
    changeMonsterRole("PLAYER");
    await waitFor(() =>
      expect(
        canvas.queryByRole("tab", { name: "Monster" }),
      ).not.toBeInTheDocument(),
    );
    await waitFor(() => {
      expect(canvas.queryByRole("article")).not.toBeInTheDocument();
      expect(page.queryByRole("dialog")).not.toBeInTheDocument();
    });
    await canvas.findByRole("heading", { name: "Alaric" });
  },
};

export const SwitchActiveCharacter: StoryObj<typeof App> = {
  beforeEach: async () => {
    const { resetStore } = await import("./storybook/characterStore");
    const { character } = await import("./storybook/fixtures");
    resetStore([
      character,
      { ...character, id: "second-hero", name: "Balin", roomId: null },
    ]);
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("heading", { name: "Alaric" });
    await userEvent.click(canvas.getByRole("tab", { name: "Charaktere" }));
    await userEvent.click(
      await canvas.findByRole("button", {
        name: "Held Balin auswählen",
      }),
    );
    await canvas.findByText(
      "Held ausgewählt und Token auf dem Spielfeld bereit.",
    );
    await userEvent.click(canvas.getByRole("tab", { name: "Charakter" }));
    await expect(
      await canvas.findByRole("heading", { name: "Balin" }),
    ).toBeVisible();
  },
};
