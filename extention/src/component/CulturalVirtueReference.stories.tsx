import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { CulturalVirtueReference } from "./CulturalVirtueReference";
import { Cultures } from "../assets/Cultuers";
import { culturalVirtuesFor } from "../assets/CulturalVirtues";
const meta = {
  title: "Regeln/Kulturelle Vorteile",
  component: CulturalVirtueReference,
  args: { culture: "Bardinger", wisdom: 1, creation: false },
  argTypes: {
    culture: {
      control: "select",
      options: Cultures.map((culture) => culture.name),
    },
    wisdom: { control: { type: "number", min: 1, max: 6 } },
    creation: { control: "boolean" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Eigene Regelkurzfassungen der 36 kulturellen Vorteile, anhand der deutschen GRW-Fotos S. 81–89. Die Auswahl erfolgt erst ab Weisheit 2; diese Karten vergeben keine Vorteile und wenden keine Effekte an.",
      },
    },
  },
} satisfies Meta<typeof CulturalVirtueReference>;
export default meta;
type Story = StoryObj<typeof meta>;
const verify: NonNullable<Story["play"]> = async ({ canvasElement, args }) => {
  const canvas = within(canvasElement);
  const entries = culturalVirtuesFor(args.culture);
  expect(canvas.getAllByRole("article")).toHaveLength(6);
  for (const entry of entries) {
    expect(canvas.getByRole("heading", { name: entry.name })).toBeVisible();
    expect(canvas.getByText(entry.effect)).toBeVisible();
  }
  expect(canvas.queryByRole("button")).not.toBeInTheDocument();
  expect(canvas.queryByRole("radio")).not.toBeInTheDocument();
};
export const Bardinger: Story = { play: verify };
export const Elben: Story = {
  args: { culture: "Elben aus Lindon" },
  play: verify,
};
export const Hobbits: Story = {
  args: { culture: "Hobbits aus dem Auenland" },
  play: verify,
};
export const Bree: Story = {
  args: { culture: "Menschen aus Bree" },
  play: verify,
};
export const Waldlaeufer: Story = {
  args: { culture: "Waldläufer des Nordens" },
  play: verify,
};
export const Zwerge: Story = {
  args: { culture: "Zwerge aus Durins Volk" },
  play: verify,
};
export const Erstellung: Story = {
  args: { creation: true },
  play: async (context) => {
    await verify(context);
    expect(within(context.canvasElement).getByRole("alert")).toHaveTextContent(
      "keiner dieser Vorteile wählbar",
    );
    expect(
      within(context.canvasElement).getAllByText("Ab Weisheit 2"),
    ).toHaveLength(6);
  },
};
export const WeisheitZwei: Story = {
  args: { wisdom: 2 },
  play: async (context) => {
    await verify(context);
    expect(
      within(context.canvasElement).getAllByText(
        "Weisheit erfüllt · ab Rang 2",
      ),
    ).toHaveLength(6);
  },
};
