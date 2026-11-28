import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box } from "@mui/material";
import { expect, fn, userEvent, within } from "storybook/test";
import PatronCard from "./PatronCard";
import { PATRONS } from "../../assets/Patrons";

const meta = {
  title: "Charaktererstellung/PatronCard",
  component: PatronCard,
  parameters: {
    docs: {
      description: {
        component:
          "Gönnerkarte mit eigener Illustration, Hintergrundtext und getrenntem Regelhinweis. Die native Schaltfläche ist per Tastatur auswählbar; fehlende Bilder erhalten eine Ersatzdarstellung. Bildherkunft und Prompts stehen bei den Assets in PROVENANCE.md.",
      },
    },
  },
  args: { patron: PATRONS[0], selected: false, onSelect: fn() },
  render: (args) => (
    <Box sx={{ width: 320, maxWidth: "100%" }}>
      <PatronCard {...args} />
    </Box>
  ),
} satisfies Meta<typeof PatronCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const KeyboardSelection: Story = {
  play: async ({ canvasElement, args }) => {
    const card = within(canvasElement).getByRole("button", {
      name: args.patron.name,
    });
    await expect(card).toHaveAttribute("aria-pressed", "false");
    await expect(
      within(canvasElement).getByRole("img", { name: args.patron.imageAlt }),
    ).toBeVisible();
    card.focus();
    await userEvent.keyboard("[Space]");
    await expect(args.onSelect).toHaveBeenCalledWith(args.patron.id);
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
      within(canvasElement).getByRole("img", { name: /Kein Bild/ }),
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
    <Box sx={{ width: 240, maxWidth: "100%" }}>
      <PatronCard {...args} />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const card = within(canvasElement).getByRole("button", {
      name: PATRONS[5].name,
    });
    await expect(card).toBeVisible();
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  },
};
