import {
  sheetArgs,
  sheetArgTypes,
  type SheetStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import EquipmentBox from "./EquipmentBox";
import { CharacterSheetProvider } from "../context/CharacterSheetContext";
import { resetStore } from "../../storybook/characterStore";
import { character } from "../../storybook/fixtures";
import { ALL_SHIELDS } from "../../assets/WarGear";
import { withSheet } from "../../storybook/decorators";
export default {
  title: "Charakterbogen/EquipmentBox",
  parameters: {
    docs: {
      description: {
        component:
          "Zeigt Rüstung, Helm und Schild mit den zugehörigen Werten und ihrer Belastung. Nicht belegte Ausrüstungsplätze bleiben als leere Zeilen sichtbar.",
      },
    },
  },

  component: EquipmentBox,
  argTypes: sheetArgTypes,
  args: sheetArgs,
  decorators: [withSheet],
} satisfies Meta<SheetStoryArgs<typeof EquipmentBox>>;
export const Default: StoryObj<SheetStoryArgs<typeof EquipmentBox>> = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Rüstung")).toBeVisible();
  },
};

const shieldValues = (
  parry: number,
): StoryObj<SheetStoryArgs<typeof EquipmentBox>> => ({
  parameters: {
    docs: {
      description: {
        story: `Regressionstest für Issue #6: Ein Schild mit Parade ${parry} und Belastung 2. Beide Werte werden in ihrem beschrifteten Bereich geprüft; Parade 0 ist ein synthetischer Grenzfall, keine Spielregel.`,
      },
    },
  },
  beforeEach: () =>
    resetStore([
      {
        ...character,
        sheet: { ...character.sheet, shield: { ...ALL_SHIELDS[0], parry } },
      },
    ]),
  render: () => (
    <CharacterSheetProvider>
      <EquipmentBox />
    </CharacterSheetProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByText("Faustschild");
    const row = within(
      canvas.getByText("Schild", { exact: true }).parentElement!.parentElement!,
    );
    await expect(
      within(row.getByText("Parade", { exact: true }).parentElement!).getByText(
        String(parry),
        { exact: true },
      ),
    ).toBeVisible();
    await expect(
      within(
        row.getByText("Belastung", { exact: true }).parentElement!,
      ).getByText("2", { exact: true }),
    ).toBeVisible();
  },
});
export const ShieldValues = shieldValues(1);
export const ZeroShieldParry = shieldValues(0);
