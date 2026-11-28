import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { PREPARED_PATRONS } from "../../assets/PreparedPatrons";
import { PreparedPatronCard } from "./PreparedPatronCard";

const meta = {
  title: "Charaktererstellung/Vorbereitete Gönner",
  component: PreparedPatronCard,
  args: { patron: PREPARED_PATRONS[0] },
  parameters: {
    docs: {
      description: {
        component:
          "Vorläufig recherchierte Erweiterungsgönner mit eigenen Einführungstexten. Bezeichnungen und Regelwirkungen müssen noch am Buch geprüft werden; die Karten sind nicht auswählbar.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: args.patron.name }),
    ).toBeVisible();
    await expect(canvas.getByText(args.patron.sourceBook)).toBeVisible();
    await expect(canvas.getByText(args.patron.description)).toBeVisible();
    const illustration = canvas.getByRole("img", {
      name: args.patron.imageAlt,
    }) as HTMLImageElement;
    await expect(illustration).toHaveAttribute("loading", "lazy");
    await waitFor(() => expect(illustration.naturalWidth).toBeGreaterThan(0));
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Gemeinschaftsbonus",
    );
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
  },
} satisfies Meta<typeof PreparedPatronCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const CelebornUndGaladriel: Story = {};
export const Frora: Story = { args: { patron: PREPARED_PATRONS[1] } };
export const Mjolin: Story = { args: { patron: PREPARED_PATRONS[2] } };
export const Daza: Story = { args: { patron: PREPARED_PATRONS[3] } };
export const Nal: Story = { args: { patron: PREPARED_PATRONS[4] } };

export const MissingImage: Story = {
  args: { patron: { ...PREPARED_PATRONS[0], image: null } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole("img", {
        name: `${args.patron.imageAlt}: Bild nicht verfügbar`,
      }),
    ).toBeVisible();
    await expect(canvas.getByText("Bild nicht verfügbar")).toBeVisible();
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
  },
};

export const BrokenImage: Story = {
  args: {
    patron: {
      ...PREPARED_PATRONS[0],
      image: "/missing-patron-illustration.webp",
    },
  },
  play: MissingImage.play,
};
