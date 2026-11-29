import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Monsters } from "./Monsters";
import { MONSTERS } from "./catalog";
import obr, {
  changeMonsterRole,
  changeSceneReady,
  sceneItems,
} from "../storybook/obr";

const meta = {
  title: "Spielleitung/Monster/Tests/Liste",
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
      await soldier.findByRole("button", { name: "Hinzufügen" }),
    );
    await canvas.findByText("Ork-Soldat auf dem Spielfeld platziert.");
    expect(sceneItems).toHaveLength(1);
    await userEvent.click(soldier.getByRole("button", { name: "Hinzufügen" }));
    await waitFor(() => expect(sceneItems).toHaveLength(2));
    await userEvent.click(soldier.getByRole("button", { name: "Info" }));
    const dialog = within(
      await within(canvasElement.ownerDocument.body).findByRole("dialog"),
    );
    await waitFor(() => expect(dialog.getByText("Feigheit:")).toBeVisible());
    expect(dialog.getByText("Hasst das Sonnenlicht:")).toBeVisible();
    await userEvent.click(
      dialog.getByRole("button", { name: "Monster-Info schließen" }),
    );
  },
};
export const KeinSpielerzugriff: Story = {
  beforeEach: () => changeMonsterRole("PLAYER"),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByText(
      "Die Monsterliste steht nur der Spielleitung zur Verfügung.",
    );
    expect(canvas.queryByRole("article")).not.toBeInTheDocument();
    expect(canvas.queryByRole("searchbox")).not.toBeInTheDocument();
  },
};
export const Rollenwechsel: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const soldier = within(
      await canvas.findByRole("article", { name: "Ork-Soldat" }),
    );
    await userEvent.click(soldier.getByRole("button", { name: "Info" }));
    const page = within(canvasElement.ownerDocument.body);
    await page.findByRole("dialog");
    changeMonsterRole("PLAYER");
    await canvas.findByText(
      "Die Monsterliste steht nur der Spielleitung zur Verfügung.",
    );
    expect(canvas.queryByRole("article")).not.toBeInTheDocument();
    expect(page.queryByRole("dialog")).not.toBeInTheDocument();
    changeMonsterRole("GM");
    await canvas.findByRole("article", { name: "Ork-Soldat" });
    expect(canvas.getAllByRole("article")).toHaveLength(MONSTERS.length);
  },
};
export const SuchenUndFiltern: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = await canvas.findByRole("searchbox", {
      name: "Monster suchen",
    });
    const reset = canvas.getByRole("button", { name: "Filter zurücksetzen" });
    expect(reset).toBeDisabled();
    expect(canvas.getAllByRole("article")).toHaveLength(MONSTERS.length);
    await userEvent.click(canvas.getByRole("combobox", { name: "Typ" }));
    await userEvent.click(
      await within(canvasElement.ownerDocument.body).findByRole("option", {
        name: "Troll",
      }),
    );
    expect(canvas.getAllByRole("article")).toHaveLength(4);
    expect(
      canvas.queryByRole("article", { name: "Ork-Soldat" }),
    ).not.toBeInTheDocument();
    expect(
      canvas.getByRole("article", { name: "Großer Höhlentroll" }),
    ).toBeVisible();
    await userEvent.click(reset);
    expect(canvas.getAllByRole("article")).toHaveLength(MONSTERS.length);
    await userEvent.type(search, "HAUPTLING");
    expect(reset).toBeEnabled();
    expect(canvas.getAllByRole("article")).toHaveLength(2);
    await userEvent.click(canvas.getByRole("combobox", { name: "Typ" }));
    await userEvent.click(
      await within(canvasElement.ownerDocument.body).findByRole("option", {
        name: "Ork",
      }),
    );
    expect(canvas.getAllByRole("article")).toHaveLength(2);
    await userEvent.clear(search);
    await userEvent.type(search, "Drache");
    expect(canvas.queryByRole("article")).not.toBeInTheDocument();
    expect(canvas.getByText("Keine Monster gefunden.")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Filter zurücksetzen" }),
    );
    expect(search).toHaveValue("");
    expect(reset).toBeDisabled();
    expect(canvas.getAllByRole("article")).toHaveLength(MONSTERS.length);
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
    expect(soldier.getByRole("button", { name: "Hinzufügen" })).toBeDisabled();
    changeSceneReady(true);
    await waitFor(() =>
      expect(soldier.getByRole("button", { name: "Hinzufügen" })).toBeEnabled(),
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
      await soldier.findByRole("button", { name: "Hinzufügen" }),
    );
    await canvas.findByText("Keine Verbindung zur Szene.");
    expect(sceneItems).toHaveLength(0);
    await userEvent.click(soldier.getByRole("button", { name: "Hinzufügen" }));
    await canvas.findByText("Ork-Soldat auf dem Spielfeld platziert.");
    expect(sceneItems).toHaveLength(1);
  },
};
