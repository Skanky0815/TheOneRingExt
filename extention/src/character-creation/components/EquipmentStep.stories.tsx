import { Box } from "@mui/material";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { EquipmentStep } from "./EquipmentStep";
import { withPreparedCreation } from "../../storybook/decorators";
const meta = {
  title: "Charaktererstellung/Schritte/EquipmentStep",
  parameters: {
    docs: {
      description: {
        component:
          "Auswahl von Waffen, Rüstung, Helm und Schild sowie nützlichen Gegenständen. Waffen lassen sich nach Kampffähigkeit filtern. Das Gegenstandslimit richtet sich in der Implementierung nach dem Lebensstandard der ausgewählten Kultur. Die Story verwendet einen lokal veränderbaren Beispielcharakter.",
      },
    },
  },
  argTypes: {
    onNext: { description: "Setzt den übergeordneten Erstellungsablauf fort." },
    onBack: {
      description:
        "Kehrt zum vorherigen Schritt zurück oder schließt die Erstellung.",
    },
  },

  component: EquipmentStep,
  decorators: [withPreparedCreation],
  args: { onNext: fn(), onBack: fn() },
} satisfies Meta<typeof EquipmentStep>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "Anfängliche Ausrüstung" }),
    ).toBeVisible();
  },
};

export const Narrow: StoryObj<typeof meta> = {
  render: (args) => (
    <Box sx={{ width: 320, maxWidth: "100%" }}>
      <EquipmentStep {...args} />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Schwert auswählen" }),
    ).toBeVisible();
    const images = canvas.getAllByRole("img");
    for (const image of images) {
      await expect(image.getBoundingClientRect().width).toBeLessThanOrEqual(
        320,
      );
      await expect(image.getBoundingClientRect().width).toBeGreaterThan(200);
    }
  },
};
