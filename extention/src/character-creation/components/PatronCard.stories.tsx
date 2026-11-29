import { PatronPreview, patronOptions } from "../../storybook/CardPreviews";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { PATRONS } from "../../assets/Patrons";

const meta = {
  title: "Charaktererstellung/Komponenten/Gönnerkarte",
  id: "charaktererstellung-patroncard",
  component: PatronPreview,
  argTypes: { patron: { control: "select", options: patronOptions } },
  parameters: {
    docs: {
      description: {
        component:
          "Gönnerkarte mit eigener Illustration, Hintergrundtext und getrenntem Regelhinweis. Die native Schaltfläche ist per Tastatur auswählbar; fehlende Bilder erhalten eine Ersatzdarstellung. Bildherkunft und Prompts stehen bei den Assets in PROVENANCE.md.",
      },
    },
  },
  args: { patron: PATRONS[0].name, selected: false, onSelect: fn() },
} satisfies Meta<typeof PatronPreview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Interaktiv",
  play: async ({ canvasElement, args }) => {
    const patron =
      typeof args.patron === "string"
        ? PATRONS.find((item) => item.name === args.patron)!
        : args.patron;
    const card = within(canvasElement).getByRole("button", {
      name: patron.name,
    });
    await expect(card).toHaveAttribute("aria-pressed", "false");
    await expect(
      within(canvasElement).getByRole("img", { name: patron.imageAlt }),
    ).toBeVisible();
    await expect(
      within(canvasElement).getByText(
        `Bevorzugte Berufungen: ${patron.preferredCallings.join(", ")}`,
      ),
    ).toBeVisible();
    await expect(
      within(canvasElement).getByText(`Ziel: ${patron.goal}`),
    ).toBeVisible();
    await expect(within(canvasElement).getByText(patron.effect)).toBeVisible();
    card.focus();
    await userEvent.keyboard("[Space]");
    await expect(args.onSelect).toHaveBeenCalledWith(patron.id);
  },
};
export const MissingImage: Story = {
  name: "Fehlendes Bild",
  args: { patron: { ...PATRONS[0], image: null } },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("img", { name: /Bild nicht verfügbar/ }),
    ).toBeVisible();
  },
};
export const BrokenImage: Story = {
  name: "Ladefehler",
  args: { patron: { ...PATRONS[0], image: "data:image/png;base64,invalid" } },
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByText("Bild nicht verfügbar"),
    ).toBeVisible();
  },
};
export const NarrowWithLongText: Story = {
  name: "Schmaler Textumbruch",
  args: {
    patron: { ...PATRONS[5], description: PATRONS[5].description.repeat(3) },
  },
  render: (args) => (
    <div style={{ width: 240, maxWidth: "100%" }}>
      <PatronPreview {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const card = within(canvasElement).getByRole("button", {
      name: PATRONS[5].name,
    });
    await expect(card).toBeVisible();
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  },
};
