import { useEffect } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { MonsterTokenInfo } from "./MonsterTokenInfo";
import { MONSTERS, ORC_SOLDIER, findMonster } from "./catalog";
import { MONSTER_TOKEN_KEY, placeMonster } from "./monsterTokens";
import obr, {
  changeMonsterRole,
  replaceSceneItems,
  sceneItems,
} from "../storybook/obr";

function TokenInfoPreview({
  monsterId,
  isGameMaster,
}: {
  monsterId: string;
  isGameMaster: boolean;
}) {
  useEffect(() => {
    const item = sceneItems[0];
    replaceSceneItems([
      { ...item, metadata: { [MONSTER_TOKEN_KEY]: { version: 1, monsterId } } },
    ]);
    changeMonsterRole(isGameMaster ? "GM" : "PLAYER");
  }, [monsterId, isGameMaster]);
  return <MonsterTokenInfo tokenId={sceneItems[0].id} />;
}

const meta = {
  title: "Spielleitung/Monster/Token-Info",
  component: TokenInfoPreview,
  beforeEach: async ({ args }) => {
    changeMonsterRole("GM");
    await placeMonster(ORC_SOLDIER);
    changeMonsterRole(args.isGameMaster ? "GM" : "PLAYER");
  },
  args: { monsterId: "orc-soldier", isGameMaster: false },
  argTypes: {
    monsterId: {
      control: {
        type: "select",
        labels: Object.fromEntries(MONSTERS.map(({ id, name }) => [id, name])),
      },
      options: MONSTERS.map(({ id }) => id),
    },
    isGameMaster: {
      control: "boolean",
      description:
        "Zusätzliche Spielleitungswerte; Spieler sehen nur Bild und Beschreibung.",
    },
  },
} satisfies Meta<typeof TokenInfoPreview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const TokenInfo: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await canvas.findByText(findMonster(args.monsterId)!.description);
    await waitFor(() => {
      if (args.isGameMaster)
        expect(canvas.getAllByRole("definition")).toHaveLength(6);
      else expect(canvas.queryByRole("definition")).not.toBeInTheDocument();
    });
    changeMonsterRole(args.isGameMaster ? "PLAYER" : "GM");
    await waitFor(() => {
      if (args.isGameMaster)
        expect(canvas.queryByRole("definition")).not.toBeInTheDocument();
      else expect(canvas.getAllByRole("definition")).toHaveLength(6);
    });
    changeMonsterRole(args.isGameMaster ? "GM" : "PLAYER");
    await waitFor(() => {
      if (args.isGameMaster)
        expect(canvas.getAllByRole("definition")).toHaveLength(6);
      else expect(canvas.queryByRole("definition")).not.toBeInTheDocument();
    });
    await userEvent.click(
      canvas.getByRole("button", { name: "Monster-Info schließen" }),
    );
    expect(obr.popover.close).toHaveBeenCalled();
  },
};
