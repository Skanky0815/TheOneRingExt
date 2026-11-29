import { PatronPreview, patronOptions } from "../../storybook/CardPreviews";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { PATRONS } from "../../assets/Patrons";

const meta = {
  title: "Charaktererstellung/PatronCard",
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

export const Vorschau: Story = {};
export const Beschreibungsvorschau: Story = {
  args: { patron: "Nál, die Schmiedin" },
  play: async ({ canvasElement }) => {
    expect(
      within(canvasElement).getByRole("heading", {
        name: "Nál, die Schmiedin",
      }),
    ).toBeVisible();
  },
};

export const KeyboardSelection: Story = {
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
    card.focus();
    await userEvent.keyboard("[Space]");
    await expect(args.onSelect).toHaveBeenCalledWith(patron.id);
  },
};
export const Selected: Story = {
  args: { selected: true, patron: PATRONS[1] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Bilbo Beutlin" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByText("Ausgewählt")).toBeVisible();
  },
};
export const MissingImage: Story = {
  args: { patron: { ...PATRONS[0], image: null } },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("img", { name: /Bild nicht verfügbar/ }),
    ).toBeVisible();
  },
};
export const BrokenImage: Story = {
  args: { patron: { ...PATRONS[0], image: "data:image/png;base64,invalid" } },
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByText("Bild nicht verfügbar"),
    ).toBeVisible();
  },
};
export const NarrowWithLongText: Story = {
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
