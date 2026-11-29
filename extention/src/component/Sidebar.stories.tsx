import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import Sidebar from "./Sidebar";
export default {
  title: "Komponenten/Sidebar",
  parameters: {
    docs: {
      description: {
        component:
          "Vertikale Navigation zu Charakterbogen, Notizen und Heldenübersicht. Der ausgewählte Reiter wird im Navigationskontext gehalten.",
      },
    },
  },

  component: Sidebar,
  args: { canManageMonsters: true },
  argTypes: {
    canManageMonsters: {
      control: "boolean",
      description: "Monsterliste nur für die Spielleitung anzeigen.",
    },
  },
} satisfies Meta<typeof Sidebar>;
export const Navigation: StoryObj<typeof Sidebar> = {
  parameters: {
    docs: {
      description: {
        story:
          "Wechselt vom Reiter Charakter zu Charaktere und prüft die sichtbare Auswahl.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    if (args.canManageMonsters)
      expect(canvas.getByRole("tab", { name: "Monster" })).toBeVisible();
    else
      expect(
        canvas.queryByRole("tab", { name: "Monster" }),
      ).not.toBeInTheDocument();
    await expect(
      canvas.getByRole("tab", { name: "Charakter" }),
    ).toHaveAttribute("aria-selected", "true");
    await userEvent.click(canvas.getByRole("tab", { name: "Charaktere" }));
    await expect(
      canvas.getByRole("tab", { name: "Charaktere" }),
    ).toHaveAttribute("aria-selected", "true");
  },
};
