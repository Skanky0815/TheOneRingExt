import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import App from "./App";
export default {
  title: "Abläufe/Erweiterung",
  parameters: {
    docs: {
      description: {
        component:
          "Die Erweiterung mit Navigation zwischen Charakterbogen, Notizen und Heldenübersicht. Die Notizansicht ist derzeit ein Platzhalter. In Storybook werden API- und Owlbear-Aufrufe lokal simuliert.",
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
  },
};
