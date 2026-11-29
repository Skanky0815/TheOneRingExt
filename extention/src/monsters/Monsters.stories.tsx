import { useEffect } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { Monsters } from "./Monsters";
import { changeMonsterRole, changeSceneReady } from "../storybook/obr";

function MonsterListPreview({ sceneReady }: { sceneReady: boolean }) {
  useEffect(() => changeSceneReady(sceneReady), [sceneReady]);
  return <Monsters />;
}

const meta = {
  title: "Spielleitung/Monster/Liste",
  component: MonsterListPreview,
  beforeEach: () => changeMonsterRole("GM"),
  args: { sceneReady: true },
  argTypes: {
    sceneReady: {
      control: "boolean",
      description: "Eine bereite Szene erlaubt das Hinzufügen von Tokens.",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "GM-Monsterliste mit Namenssuche, Typfilter und Token-Aktionen. Spieler öffnen einzelne Monsterinformationen am Token; sie haben keinen Zugriff auf diese Liste.",
      },
    },
  },
} satisfies Meta<typeof MonsterListPreview>;
export default meta;

export const Liste: StoryObj<typeof meta> = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const soldier = within(
      await canvas.findByRole("article", { name: "Ork-Soldat" }),
    );
    await waitFor(() =>
      expect(
        soldier.getByRole("button", { name: "Hinzufügen" }),
      ).toHaveProperty("disabled", !args.sceneReady),
    );
  },
};
