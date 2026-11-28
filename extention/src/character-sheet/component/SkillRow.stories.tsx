import { dicePlusResponse } from "../../storybook/dicePlus";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within, userEvent, waitFor } from "storybook/test";
import SkillRow from "./SkillRow";
import { withSheet, attributeCheck } from "../../storybook/decorators";
import useCharacterSheet from "../hook/useCharacterSheet";
import CharacterSheetContext, {
  CharacterSheetProvider,
  type Character,
} from "../context/CharacterSheetContext";
import CurrentStatsBox from "./CurrentStatsBox";
import { character } from "../../storybook/fixtures";
import { requests, resetStore } from "../../storybook/characterStore";
import obr from "../../storybook/obr";
import {
  DICE_PLUS_CHANNELS,
  rollResultChannel,
  type RollRequest,
} from "../../libs/dicePlus";
import { ID } from "../../App";
const meta = {
  title: "Charakterbogen/SkillRow",
  parameters: {
    docs: {
      description: {
        component:
          "Ein Klick auf die Fertigkeit öffnet den Würfeldialog. Erst die Bestätigung startet die Probe. Bevorzugung und passende Gegenstände werden vorbelegt; Hoffnung, Inspiration aus Merkmalen oder Volk des Bogens, ein zugesagter Unterstützer und situative Würfel werden getrennt ausgewählt und aufgeschlüsselt. Der Helfer trägt seine Hoffnungskosten selbst in seinem Bogen ein.",
      },
    },
  },
  component: SkillRow,
  args: { skill: { name: "Athletik", value: 2, favorite: true }, tn: 15 },
  decorators: [withSheet],
} satisfies Meta<typeof SkillRow>;
export default meta;
type Story = StoryObj<typeof meta>;
const bodyOf = (canvasElement: HTMLElement) =>
  within(canvasElement.ownerDocument.body);

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = bodyOf(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Athletik" }));
    await expect(attributeCheck).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(
        body.getByRole("heading", { name: /Probe: Athletik.*2W12 \+ 3W6/ }),
      ).toBeVisible(),
    );
    await expect(
      body.getByRole("img", { name: "Schwellenwert 15" }),
    ).toBeVisible();
    await userEvent.hover(
      body.getByRole("button", { name: "Information zu Hoffnung" }),
    );
    await expect(await body.findByRole("tooltip")).toHaveTextContent(
      "Verfügbare Hoffnung: 12",
    );
    await userEvent.unhover(
      body.getByRole("button", { name: "Information zu Hoffnung" }),
    );
    await userEvent.click(body.getByRole("button", { name: "Würfeln" }));
    await expect(attributeCheck).toHaveBeenCalledWith(
      expect.objectContaining({
        label: "Athletik",
        plan: expect.objectContaining({
          successDice: 3,
          mode: "favoured",
          hopeCost: 0,
        }),
      }),
      15,
    );
  },
};
export const BonusesAndCancellation: Story = {
  play: async ({ canvasElement }) => {
    const body = bodyOf(canvasElement);
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    );
    await userEvent.click(body.getByRole("radio", { name: "Normal" }));
    await expect(body.queryByRole("textbox")).not.toBeInTheDocument();
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
    const inspiration = body.getByRole("button", {
      name: "Inspiration verwenden",
    });
    await expect(inspiration).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(inspiration);
    await expect(inspiration).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(
      body.getByRole("checkbox", { name: "Unterstützung zugesagt (+1W6)" }),
    );
    await expect(
      body.getByRole("heading", { name: /Probe: Athletik.*1W12 \+ 6W6/ }),
    ).toBeVisible();

    await userEvent.click(body.getByRole("button", { name: "Würfeln" }));
    await expect(attributeCheck).toHaveBeenCalledWith(
      expect.objectContaining({
        plan: expect.objectContaining({
          mode: "normal",
          successDice: 6,
          hopeCost: 1,
          supportHopeCost: 1,
        }),
      }),
      15,
    );
  },
};
export const Cancel: Story = {
  play: async ({ canvasElement }) => {
    const body = bodyOf(canvasElement);
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    );
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
    await userEvent.click(body.getByRole("button", { name: "Abbrechen" }));
    await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(attributeCheck).not.toHaveBeenCalled();
  },
};
export const FailureAndRetry: Story = {
  play: async ({ canvasElement }) => {
    const body = bodyOf(canvasElement);
    attributeCheck.mockRejectedValueOnce(
      new Error("DicePlus antwortet nicht."),
    );
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    );
    const roll = body.getByRole("button", { name: "Würfeln" });
    await userEvent.click(roll);
    await expect(
      await body.findByText("DicePlus antwortet nicht."),
    ).toBeVisible();
    await expect(roll).toBeEnabled();
    await userEvent.click(roll);
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await expect(attributeCheck).toHaveBeenCalledTimes(2);
  },
};
export const PendingRoll: Story = {
  play: async ({ canvasElement }) => {
    const body = bodyOf(canvasElement);
    let complete!: () => void;
    attributeCheck.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          complete = resolve;
        }),
    );
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    );
    const roll = body.getByRole("button", { name: "Würfeln" });
    await userEvent.dblClick(roll);
    await expect(roll).toBeDisabled();
    await expect(
      body.getByRole("button", { name: "Abbrechen" }),
    ).toBeDisabled();
    await expect(attributeCheck).toHaveBeenCalledTimes(1);
    complete();
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  },
};
function WithoutHope() {
  const context = useCharacterSheet();
  return (
    <CharacterSheetContext.Provider
      value={{
        ...context,
        character: {
          ...character,
          sheet: {
            ...character.sheet,
            currentStats: { ...character.sheet.currentStats, hope: 0 },
          },
        },
      }}
    >
      <SkillRow
        skill={{ name: "Athletik", value: 2, favorite: false }}
        tn={15}
      />
    </CharacterSheetContext.Provider>
  );
}
export const NoHope: Story = {
  render: () => <WithoutHope />,
  play: async ({ canvasElement }) => {
    const body = bodyOf(canvasElement);
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    );
    await expect(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    ).toBeDisabled();
    await expect(
      body.getByRole("button", { name: "Inspiration verwenden" }),
    ).toBeDisabled();
    await expect(body.getByRole("button", { name: "Würfeln" })).toBeEnabled();
  },
};
function PersistedSkill() {
  const context = useCharacterSheet();
  const skill = context.character?.sheet.skills.strength.find(
    (skill) => skill.name === "Athletik",
  );
  return skill ? (
    <>
      <SkillRow skill={skill} tn={15} />
      <CurrentStatsBox />
    </>
  ) : null;
}
const seedOneHope = () =>
  resetStore([
    {
      ...character,
      sheet: {
        ...character.sheet,
        currentStats: { ...character.sheet.currentStats, hope: 1 },
      },
    },
  ]);
const requestAfterClick = async () => {
  await waitFor(() =>
    expect(
      obr.broadcast.sendMessage.mock.calls.filter(
        ([channel]) => channel === DICE_PLUS_CHANNELS.rollRequest,
      ),
    ).toHaveLength(1),
  );
  return obr.broadcast.sendMessage.mock.calls.find(
    ([channel]) => channel === DICE_PLUS_CHANNELS.rollRequest,
  )?.[1] as RollRequest;
};
export const HopeSpentOnce: Story = {
  beforeEach: seedOneHope,
  render: () => (
    <CharacterSheetProvider defaultDiceProvider="dicePlus">
      <PersistedSkill />
    </CharacterSheetProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = bodyOf(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: "Athletik" }),
    );
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
    await userEvent.click(body.getByRole("button", { name: "Abbrechen" }));
    await expect(requests.filter((r) => r.method === "put")).toHaveLength(0);
    await userEvent.click(canvas.getByRole("button", { name: "Athletik" }));
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
    await userEvent.dblClick(body.getByRole("button", { name: "Würfeln" }));
    const request = await requestAfterClick();
    await expect(
      (requests.findLast((r) => r.method === "put")?.data as Character).sheet
        .currentStats.hope,
    ).toBe(0);
    const counts = request.diceNotation.match(/^(\d+)d12(?:\+(\d+)d6)?/)!;
    await obr.broadcast.sendMessage(
      rollResultChannel(ID),
      dicePlusResponse(
        request.rollId,
        Array(Number(counts[1])).fill(8),
        Array(Number(counts[2] ?? 0)).fill(5),
      ),
    );
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("spinbutton", { name: "Aktuelle Hoffnung" }),
      ).toHaveValue(0),
    );
    await expect(requests.filter((r) => r.method === "put")).toHaveLength(1);
  },
};
export const StartFailureRefundsHope: Story = {
  beforeEach: seedOneHope,
  render: () => (
    <CharacterSheetProvider defaultDiceProvider="dicePlus">
      <PersistedSkill />
    </CharacterSheetProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = bodyOf(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: "Athletik" }),
    );
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
    obr.broadcast.sendMessage.mockRejectedValueOnce(
      new Error("Senden fehlgeschlagen"),
    );
    await userEvent.click(body.getByRole("button", { name: "Würfeln" }));
    await expect(
      await body.findByText(
        "Die Würfelanfrage konnte nicht an DicePlus gesendet werden.",
      ),
    ).toBeVisible();
    await expect(
      (requests.findLast((r) => r.method === "put")?.data as Character).sheet
        .currentStats.hope,
    ).toBe(1);
    await expect(requests.filter((r) => r.method === "put")).toHaveLength(2);
  },
};
export const UncertainFailureKeepsHopeSpent: Story = {
  beforeEach: seedOneHope,
  render: () => (
    <CharacterSheetProvider defaultDiceProvider="dicePlus">
      <PersistedSkill />
    </CharacterSheetProvider>
  ),
  play: async ({ canvasElement }) => {
    const body = bodyOf(canvasElement);
    await userEvent.click(
      await within(canvasElement).findByRole("button", { name: "Athletik" }),
    );
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
    await userEvent.click(body.getByRole("button", { name: "Würfeln" }));
    const request = await requestAfterClick();
    await obr.broadcast.sendMessage(`${ID}/roll-error`, {
      rollId: request.rollId,
      error: "Unklarer Anbieterfehler",
    });
    await expect(
      await body.findByText(/Der Hoffnungspunkt bleibt verbraucht/),
    ).toBeVisible();
    await expect(
      (requests.findLast((r) => r.method === "put")?.data as Character).sheet
        .currentStats.hope,
    ).toBe(0);
    await expect(requests.filter((r) => r.method === "put")).toHaveLength(1);
  },
};

function WithoutMatchingItem() {
  const context = useCharacterSheet();
  return (
    <CharacterSheetContext.Provider
      value={{
        ...context,
        character: {
          ...character,
          sheet: { ...character.sheet, items: [] },
        },
      }}
    >
      <SkillRow
        skill={{ name: "Athletik", value: 2, favorite: true }}
        tn={15}
      />
    </CharacterSheetContext.Provider>
  );
}
export const NoMatchingItem: Story = {
  render: () => <WithoutMatchingItem />,
  play: async ({ canvasElement }) => {
    const body = bodyOf(canvasElement);
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    );
    const item = body.getByRole("checkbox", {
      name: "Passenden Gegenstand verwenden (+1W6)",
    });
    await expect(item).toBeDisabled();
    await expect(item).not.toBeChecked();
    await waitFor(() =>
      expect(
        body.getByRole("heading", { name: /Probe: Athletik.*2W12 \+ 2W6/ }),
      ).toBeVisible(),
    );
    await userEvent.click(body.getByRole("button", { name: "Würfeln" }));
    await expect(attributeCheck).toHaveBeenCalledWith(
      expect.objectContaining({
        plan: expect.objectContaining({ successDice: 2 }),
      }),
      15,
    );
  },
};
