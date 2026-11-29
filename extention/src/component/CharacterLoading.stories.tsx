import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { CharacterLoading } from "./CharacterLoading";

const meta = {
  title: "Komponenten/Charakter-Ladeansicht",
  component: CharacterLoading,
  args: { variant: "overview" },
  argTypes: {
    variant: {
      control: "select",
      options: ["overview", "editor", "sheet"],
      description:
        "Struktur für Heldenauswahl, eigenständigen Editor oder Charakterbogen.",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "MUI-Skeletons für die anfängliche Datenabfrage. Die Variante lässt sich über Controls wechseln. Platzhalter sind nicht bedienbar und für Screenreader ausgeblendet; der Ladehinweis bleibt zugänglich. Bei reduzierter Bewegung entfällt die Animation.",
      },
    },
  },
} satisfies Meta<typeof CharacterLoading>;
export default meta;

export const Default: StoryObj<typeof meta> = {
  name: "Interaktiv",
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent(
      args.variant === "sheet"
        ? "Charakterbogen wird geladen"
        : "Helden werden geladen",
    );
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
  },
};
