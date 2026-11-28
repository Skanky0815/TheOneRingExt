import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within, waitFor } from "storybook/test";
import { DICE_SYMBOL_URLS } from "./diceSymbols";
const labels = {
  gandalf: "Gandalf-Rune",
  eye: "Auge von Sauron",
  success: "Erfolgszeichen",
};
function Symbols() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, padding: 24 }}>
      {Object.entries(DICE_SYMBOL_URLS).map(([key, url]) => (
        <figure
          key={key}
          style={{ margin: 0, textAlign: "center", color: "#880000" }}
        >
          <div
            style={{
              background: "#f9f1d9",
              padding: 16,
              border: "1px solid #ab8a55",
              borderRadius: 12,
            }}
          >
            <img
              src={url}
              alt={labels[key as keyof typeof labels]}
              width={128}
              height={128}
            />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                marginTop: 12,
              }}
            >
              <img src={url} alt="" width={48} height={48} />
              <img src={url} alt="" width={24} height={24} />
            </div>
          </div>
          <figcaption style={{ marginTop: 12 }}>
            {labels[key as keyof typeof labels]}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
const meta = {
  title: "Charakterbogen/Würfelsymbole",
  component: Symbols,
} satisfies Meta<typeof Symbols>;
export default meta;
type Story = StoryObj<typeof meta>;
export const SVG: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const label of Object.values(labels)) {
      const image = canvas.getByRole("img", {
        name: label,
      }) as HTMLImageElement;
      await waitFor(() =>
        expect(image.complete && image.naturalWidth > 0).toBe(true),
      );
    }
  },
};
