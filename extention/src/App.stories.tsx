import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import App from "./App";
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
    await expect(
      await canvas.findByRole("heading", { name: "Alaric" }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Notizen" }));
    await expect(
      canvas.getByRole("heading", { name: "Notizen" }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Charaktere" }));
    await expect(
      await canvas.findByRole("heading", { name: "Character Auswahl" }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Monster" }));
    await expect(
      canvas.getByRole("heading", { name: "Ork-Soldat" }),
    ).toBeVisible();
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
