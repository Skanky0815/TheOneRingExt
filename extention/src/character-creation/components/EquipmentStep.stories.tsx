import {
  creationArgs,
  creationArgTypes,
  type CreationStoryArgs,
} from "../../storybook/decorators";
import { character } from "../../storybook/fixtures";
import { Box } from "@mui/material";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within, userEvent } from "storybook/test";
import { EquipmentStep } from "./EquipmentStep";
import { withPreparedCreation } from "../../storybook/decorators";
const meta: Meta<CreationStoryArgs<typeof EquipmentStep>> = {
  title: "Charaktererstellung/Schritte/Ausrüstung",
  id: "charaktererstellung-schritte-equipmentstep",
  parameters: {
    docs: {
      description: {
        component:
          "Vier Accordion-Bereiche für Waffen, Rüstung einschließlich Helm, Schilde und nützliche Gegenstände. Jeweils nur ein Bereich ist geöffnet; das responsive Kartenraster bleibt erhalten. Waffen lassen sich nach Kampffähigkeit filtern. Das Gegenstandslimit richtet sich in der Implementierung nach dem Lebensstandard der ausgewählten Kultur. Die Story verwendet einen lokal veränderbaren Beispielcharakter.",
      },
    },
  },
  argTypes: {
    ...creationArgTypes,
    onNext: { description: "Setzt den übergeordneten Erstellungsablauf fort." },
    onBack: {
      description:
        "Kehrt zum vorherigen Schritt zurück oder schließt die Erstellung.",
    },
  },

  component: EquipmentStep,
  decorators: [withPreparedCreation],
  args: { ...creationArgs, onNext: fn(), onBack: fn() },
};
export default meta;
export const Default: StoryObj<typeof meta> = {
  name: "Interaktiv",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "Anfängliche Ausrüstung" }),
    ).toBeVisible();
    const weapons = canvas.getByRole("button", { name: "Waffen" });
    const armor = canvas.getByRole("button", { name: "Rüstung" });
    const items = canvas.getByRole("button", {
      name: "Nützliche Gegenstände",
    });
    expect(weapons).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(armor);
    expect(armor).toHaveAttribute("aria-expanded", "true");
    expect(weapons).toHaveAttribute("aria-expanded", "false");
    const shields = canvas.getByRole("button", { name: "Schilde" });
    await userEvent.click(shields);
    expect(shields).toHaveAttribute("aria-expanded", "true");
    expect(armor).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(items);
    expect(shields).toHaveAttribute("aria-expanded", "false");
    expect(items).toHaveAttribute("aria-expanded", "true");
    expect(armor).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(weapons);
    expect(items).toHaveAttribute("aria-expanded", "false");
  },
};

export const Narrow: StoryObj<typeof meta> = {
  name: "Schmale Ansicht",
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

export const HobbitAusrüstung: StoryObj<typeof meta> = {
  name: "Halblinge: Ausrüstungsbeschränkungen",
  args: {
    hero: {
      ...character,
      sheet: {
        ...character.sheet,
        culture: "Hobbits aus dem Auenland",
        weapons: [],
        shield: null,
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of [
      "Schwert",
      "Langschwert",
      "Langspeer",
      "Großbogen",
      "Langaxt",
      "Zweihandaxt",
      "Zweihandhacke",
    ])
      expect(
        canvas.getByRole("button", { name: `${name} auswählen` }),
      ).toBeDisabled();
    for (const name of [
      "Axt",
      "Bogen",
      "Dolch",
      "Keule",
      "Knüppel",
      "Kurzschwert",
      "Kurzspeer",
      "Speer",
    ])
      expect(
        canvas.getByRole("button", { name: `${name} auswählen` }),
      ).toBeEnabled();
    await userEvent.click(canvas.getByRole("button", { name: "Schilde" }));
    expect(
      canvas.getByRole("button", { name: "Großes Schild auswählen" }),
    ).toBeDisabled();
    expect(
      canvas.getByRole("button", { name: "Faustschild auswählen" }),
    ).toBeEnabled();
  },
};

export const Zwergenausruestung: StoryObj<typeof meta> = {
  name: "Naugrim und Unnachgiebig",
  args: {
    hero: {
      ...character,
      sheet: {
        ...character.sheet,
        culture: "Zwerge aus Durins Volk",
        weapons: [],
        shield: null,
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of ["Großbogen", "Langspeer"])
      expect(
        canvas.getByRole("button", { name: `${name} auswählen` }),
      ).toBeDisabled();
    expect(
      canvas.getByRole("button", { name: "Zweihandaxt auswählen" }),
    ).toBeEnabled();
    await userEvent.click(canvas.getByRole("button", { name: "Schilde" }));
    expect(
      canvas.getByRole("button", { name: "Großes Schild auswählen" }),
    ).toBeDisabled();
    expect(
      canvas.getByRole("button", { name: "Schild auswählen" }),
    ).toBeEnabled();
    await userEvent.click(canvas.getByRole("button", { name: "Rüstung" }));
    const card = within(
      canvas
        .getByRole("button", { name: "Lederwams auswählen" })
        .closest(".MuiCard-root") as HTMLElement,
    );
    expect(card.getByText("2")).toBeVisible();
  },
};
