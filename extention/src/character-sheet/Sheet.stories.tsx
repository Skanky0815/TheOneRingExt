import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import Sheet from "./Sheet";
import { withSheet } from "../storybook/decorators";
const meta = {
  title: "Abläufe/Charakterbogen",
  parameters: {
    docs: {
      description: {
        component:
          "Der vollständige Charakterbogen mit Attributen, Fertigkeiten, Ausrüstung und weiteren Bereichen. Die Stories zeigen einen Beispielhelden, den Ladezustand und die Ansicht ohne aktiven Charakter. Daten und Aktionen stammen aus einem Storybook-Kontext; Änderungen werden nicht auf einem Server gespeichert.",
      },
    },
  },

  component: Sheet,
  decorators: [withSheet],
} satisfies Meta<typeof Sheet>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Populated: Story = {
  parameters: {
    docs: {
      description: { story: "Vollständiger Bogen des Beispielhelden Alaric." },
    },
  },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("heading", { name: "Alaric" }),
    ).toBeVisible();
  },
};
export const Loading: Story = {
  parameters: {
    loading: true,
    docs: {
      description: {
        story: "Ladeansicht, solange noch keine Charakterdaten verfügbar sind.",
      },
    },
  },

  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("heading", { name: "Loading..." }),
    ).toBeVisible();
  },
};
export const Empty: Story = {
  parameters: {
    empty: true,
    docs: {
      description: {
        story: "Ansicht ohne aktiven Charakter mit Schaltfläche zum Erstellen.",
      },
    },
  },

  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("heading", {
        name: "Kein Character gefunden",
      }),
    ).toBeVisible();
  },
};
