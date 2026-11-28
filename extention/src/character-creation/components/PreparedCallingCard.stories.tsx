import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { PREPARED_CALLINGS } from "../../assets/PreparedCallings";
import { PreparedCallingCard } from "./PreparedCallingCard";

const meta = {
  title: "Charaktererstellung/Vorbereitete Berufungen",
  component: PreparedCallingCard,
  args: { calling: PREPARED_CALLINGS[0] },
  parameters: {
    docs: {
      description: {
        component:
          "Beschreibungsvorschauen der vier noch fehlenden Berufungen. Enthalten eigene Einführungstexte; Regeldaten und Auswahl bleiben bis zum GRW-Abgleich offen.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: args.calling.name }),
    ).toBeVisible();
    await expect(canvas.getByText(args.calling.description)).toBeVisible();
    await expect(
      canvas.getByRole("img", { name: args.calling.name }),
    ).toBeVisible();
    await expect(canvas.getByText("Noch nicht verfügbar")).toBeVisible();
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Bevorzugte Fertigkeiten",
    );
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
  },
} satisfies Meta<typeof PreparedCallingCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Streiter: Story = {};
export const Gelehrter: Story = { args: { calling: PREPARED_CALLINGS[1] } };
export const Schatzsucher: Story = { args: { calling: PREPARED_CALLINGS[2] } };
export const Hueter: Story = { args: { calling: PREPARED_CALLINGS[3] } };
