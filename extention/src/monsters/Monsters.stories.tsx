import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Monsters } from "./Monsters";
import { MonsterTokenInfo } from "./MonsterTokenInfo";
import obr, {
  changeMonsterRole,
  changeSceneReady,
  sceneItems,
} from "../storybook/obr";
import { ORC_SOLDIER } from "./catalog";
import { placeMonster } from "./monsterTokens";

const meta = {
  title: "Abläufe/Monster",
  component: Monsters,
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Monsters>;
export default meta;
type Story = StoryObj<typeof meta>;
export const PlatzierenUndInfo: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const soldier = within(
      await canvas.findByRole("article", { name: "Ork-Soldat" }),
    );
    await userEvent.click(
      await soldier.findByRole("button", { name: "Token platzieren" }),
    );
    await canvas.findByText("Ork-Soldat auf dem Spielfeld platziert.");
    expect(sceneItems).toHaveLength(1);
    await userEvent.click(
      soldier.getByRole("button", { name: "Token platzieren" }),
    );
    await waitFor(() => expect(sceneItems).toHaveLength(2));
    await userEvent.click(soldier.getByRole("button", { name: "Info" }));
    const dialog = within(
      await within(canvasElement.ownerDocument.body).findByRole("dialog"),
    );
    await waitFor(() => expect(dialog.getByText("Feigheit:")).toBeVisible());
    expect(dialog.getByText("Hasst das Sonnenlicht:")).toBeVisible();
    changeMonsterRole("PLAYER");
    await waitFor(() =>
      expect(dialog.queryByText("Feigheit:")).not.toBeInTheDocument(),
    );
    await waitFor(() =>
      expect(dialog.getByText(ORC_SOLDIER.description)).toBeVisible(),
    );
    await userEvent.click(dialog.getByRole("button", { name: "Schließen" }));
  },
};
export const Spieleransicht: Story = {
  beforeEach: () => changeMonsterRole("PLAYER"),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const soldier = within(
      await canvas.findByRole("article", { name: "Ork-Soldat" }),
    );
    await userEvent.click(soldier.getByRole("button", { name: "Info" }));
    const dialog = within(
      await within(canvasElement.ownerDocument.body).findByRole("dialog"),
    );
    await waitFor(() =>
      expect(dialog.getByText(ORC_SOLDIER.description)).toBeVisible(),
    );
    expect(dialog.queryByText("Hass")).not.toBeInTheDocument();
    expect(
      soldier.queryByRole("button", { name: "Token platzieren" }),
    ).not.toBeInTheDocument();
  },
};
export const FehlendeSzene: Story = {
  beforeEach: () => changeSceneReady(false),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const soldier = within(
      await canvas.findByRole("article", { name: "Ork-Soldat" }),
    );
    await canvas.findByText(
      "Öffne eine Szene, um Monster-Tokens zu platzieren.",
    );
    expect(
      soldier.getByRole("button", { name: "Token platzieren" }),
    ).toBeDisabled();
    changeSceneReady(true);
    await waitFor(() =>
      expect(
        soldier.getByRole("button", { name: "Token platzieren" }),
      ).toBeEnabled(),
    );
  },
};
export const Platzierungsfehler: Story = {
  beforeEach: () => {
    obr.scene.items.addItems.mockRejectedValueOnce(
      new Error("Keine Verbindung zur Szene."),
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const soldier = within(
      await canvas.findByRole("article", { name: "Ork-Soldat" }),
    );
    await userEvent.click(
      await soldier.findByRole("button", { name: "Token platzieren" }),
    );
    await canvas.findByText("Keine Verbindung zur Szene.");
    expect(sceneItems).toHaveLength(0);
    await userEvent.click(
      soldier.getByRole("button", { name: "Token platzieren" }),
    );
    await canvas.findByText("Ork-Soldat auf dem Spielfeld platziert.");
    expect(sceneItems).toHaveLength(1);
  },
};
export const TokenInfo: Story = {
  beforeEach: async () => {
    await placeMonster(ORC_SOLDIER);
  },
  render: () => <MonsterTokenInfo tokenId={sceneItems[0].id} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByText("Feigheit:");
    await userEvent.click(
      canvas.getByRole("button", { name: "Monster-Info schließen" }),
    );
    expect(obr.popover.close).toHaveBeenCalled();
  },
};
export const FehlendeZuordnung: Story = {
  render: () => <MonsterTokenInfo tokenId="unknown" />,
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByText(
      "Dieser Token ist nicht mehr vorhanden oder gehört zu keinem bekannten Monster.",
    );
  },
};
