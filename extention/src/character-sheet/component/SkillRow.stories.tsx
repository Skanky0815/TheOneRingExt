import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within, userEvent } from "storybook/test";
import SkillRow from "./SkillRow";
import { withSheet, attributeCheck } from "../../storybook/decorators";
const meta = {
  title: "Charakterbogen/SkillRow",
  parameters: {
    docs: {
      description: {
        component:
          "Eine Fertigkeit mit Wert, Markierung für bevorzugte Fertigkeiten und Hinweis auf einen passenden Gegenstand. Ein Klick auf den Namen fordert eine Probe an. Der Test prüft die aktuelle Würfelnotation für eine bevorzugte Fertigkeit mit Gegenstand; ein echtes DicePlus-Ergebnis wird hier nicht erzeugt.",
      },
    },
  },
  argTypes: {
    skill: { description: "Name, Wert und Bevorzugung der Fertigkeit." },
    tn: { description: "Schwellenwert für die angeforderte Probe." },
  },

  component: SkillRow,
  args: { skill: { name: "Athletik", value: 2, favorite: true }, tn: 15 },
  decorators: [withSheet],
} satisfies Meta<typeof SkillRow>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Athletik" }));
    await expect(attributeCheck).toHaveBeenCalledWith(
      { diceNotation: "2d12kh1+3d6", label: "Athletik" },
      15,
    );
  },
};
