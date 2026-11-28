import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "storybook/test";
import { CharacterSheetProvider } from "../context/CharacterSheetContext";
import useCharacterSheet from "../hook/useCharacterSheet";
import SkillRow from "../component/SkillRow";
import CurrentStatsBox from "../component/CurrentStatsBox";
import { character } from "../../storybook/fixtures";
import { resetStore } from "../../storybook/characterStore";
import { dicePlusResponse } from "../../storybook/dicePlus";
import obr from "../../storybook/obr";
import {
  DICE_PLUS_CHANNELS,
  rollResultChannel,
  type RollRequest,
} from "../../libs/dicePlus";
import { ID } from "../../App";
import { updateCurrentStats } from "../action/character";

function Probe() {
  const { character: hero } = useCharacterSheet();
  const skill = hero?.sheet.skills.strength.find(
    (skill) => skill.name === "Athletik",
  );
  return skill ? (
    <>
      <SkillRow skill={skill} tn={12} />
      <CurrentStatsBox />
    </>
  ) : null;
}
const meta = {
  title: "Charakterbogen/Probenauswertung",
  component: Probe,
  render: () => (
    <CharacterSheetProvider defaultDiceProvider="dicePlus">
      <Probe />
    </CharacterSheetProvider>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "Echter Probenablauf mit simulierten DicePlus-Einzelwürfeln. W12: 11 = Auge, 12 = Gandalf. Die TOR-Auswertung wählt den Heldenwürfel selbst, ignoriert bei Erschöpft W6-Seiten 1–3 und berücksichtigt Verzweifelt vor dem Hoffnungseinsatz. Das korrigierte Ergebnis erscheint als Owlbear-Mitteilung (in Storybook geprüft, nicht als echtes Pop-up).",
      },
    },
  },
} satisfies Meta<typeof Probe>;
export default meta;
type Story = StoryObj<typeof meta>;
const seed = ({
  rank = 2,
  favorite = false,
  weary = false,
  miserable = false,
  hope = 12,
  shadow = 0,
} = {}) =>
  resetStore([
    {
      ...character,
      sheet: {
        ...character.sheet,
        items: [],
        currentStats: {
          ...character.sheet.currentStats,
          endurance: weary ? 0 : character.sheet.endurance,
          hope,
          shadow: miserable ? hope : shadow,
        },
        skills: {
          ...character.sheet.skills,
          strength: character.sheet.skills.strength.map((skill) =>
            skill.name === "Athletik"
              ? { ...skill, value: rank, favorite }
              : skill,
          ),
        },
      },
    },
  ]);
const start = async (
  canvasElement: HTMLElement,
  options: { hope?: boolean; illFavoured?: boolean } = {},
) => {
  const body = within(canvasElement.ownerDocument.body);
  await userEvent.click(
    await within(canvasElement).findByRole("button", { name: "Athletik" }),
  );
  if (options.hope)
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
  if (options.illFavoured)
    await userEvent.click(body.getByRole("radio", { name: "Benachteiligt" }));
  const previous = obr.broadcast.sendMessage.mock.calls.filter(
    ([channel]) => channel === DICE_PLUS_CHANNELS.rollRequest,
  ).length;
  await userEvent.click(body.getByRole("button", { name: "Würfeln" }));
  await waitFor(() =>
    expect(
      obr.broadcast.sendMessage.mock.calls.filter(
        ([channel]) => channel === DICE_PLUS_CHANNELS.rollRequest,
      ),
    ).toHaveLength(previous + 1),
  );
  const request = obr.broadcast.sendMessage.mock.calls.findLast(
    ([channel]) => channel === DICE_PLUS_CHANNELS.rollRequest,
  )![1] as RollRequest;
  await expect(request.showResults).toBe(false);
  return request;
};
const reply = async (
  canvasElement: HTMLElement,
  request: RollRequest,
  feat: number[],
  success: number[],
  text: string,
  successful: boolean,
) => {
  await obr.broadcast.sendMessage(
    rollResultChannel(ID),
    dicePlusResponse(request.rollId, feat, success),
  );
  await waitFor(() =>
    expect(obr.notification.show).toHaveBeenLastCalledWith(
      expect.stringContaining(text),
      successful ? "SUCCESS" : "ERROR",
    ),
  );
  await within(canvasElement).findByRole("button", { name: "Athletik" });
};

export const Gandalf: Story = {
  beforeEach: () => seed({ rank: 0, weary: true, miserable: true }),
  play: async ({ canvasElement }) => {
    const request = await start(canvasElement);
    await reply(
      canvasElement,
      request,
      [12],
      [],
      "Gandalf: automatischer Erfolg",
      true,
    );
  },
};
export const EyeCanSucceed: Story = {
  beforeEach: () => seed(),
  play: async ({ canvasElement }) => {
    await reply(
      canvasElement,
      await start(canvasElement),
      [11],
      [6, 6],
      "Außergewöhnlicher Erfolg (12 / SW 12)",
      true,
    );
  },
};
export const MiserableEyeFails: Story = {
  beforeEach: () => seed({ miserable: true }),
  play: async ({ canvasElement }) => {
    await reply(
      canvasElement,
      await start(canvasElement),
      [11],
      [6, 6],
      "Auge bei Verzweifelt: automatischer Fehlschlag",
      false,
    );
  },
};
export const WearyIgnoresLowDice: Story = {
  beforeEach: () => seed({ weary: true }),
  play: async ({ canvasElement }) => {
    await reply(
      canvasElement,
      await start(canvasElement),
      [10],
      [2, 3],
      "Fehlschlag (10 / SW 12)",
      false,
    );
  },
};
export const FavouredRanksEyeLowest: Story = {
  beforeEach: () => seed({ favorite: true, miserable: true }),
  play: async ({ canvasElement }) => {
    const request = await start(canvasElement);
    await expect(request.diceNotation).toMatch(/^2d12\+2d6/);
    await expect(request.diceNotation).not.toContain("kh");
    await reply(
      canvasElement,
      request,
      [11, 10],
      [4, 5],
      "Erfolg (19 / SW 12)",
      true,
    );
  },
};
export const IllFavouredUsesEye: Story = {
  beforeEach: () => seed({ miserable: true }),
  play: async ({ canvasElement }) => {
    await reply(
      canvasElement,
      await start(canvasElement, { illFavoured: true }),
      [12, 11],
      [6, 6],
      "Auge bei Verzweifelt",
      false,
    );
  },
};
export const HopeAffectsNextRoll: Story = {
  beforeEach: () => seed({ hope: 2, shadow: 1 }),
  play: async ({ canvasElement }) => {
    const request = await start(canvasElement, { hope: true });
    await reply(
      canvasElement,
      request,
      [11],
      [6, 6, 6],
      "Außergewöhnlicher Erfolg (18 / SW 12)",
      true,
    );
    await waitFor(() =>
      expect(
        within(canvasElement).getByRole("spinbutton", {
          name: "Aktuelle Hoffnung",
        }),
      ).toHaveValue(1),
    );
    await reply(
      canvasElement,
      await start(canvasElement),
      [11],
      [6, 6],
      "Auge bei Verzweifelt",
      false,
    );
  },
};
export const ConditionsFrozenDuringRoll: Story = {
  beforeEach: () => seed(),
  play: async ({ canvasElement }) => {
    const request = await start(canvasElement);
    await updateCurrentStats(character.id, { endurance: 0, shadow: 12 });
    await reply(
      canvasElement,
      request,
      [10],
      [2, 3],
      "Erfolg (15 / SW 12)",
      true,
    );
    await reply(
      canvasElement,
      await start(canvasElement),
      [10],
      [2, 3],
      "Fehlschlag (10 / SW 12)",
      false,
    );
  },
};
export const MissingIndividualDice: Story = {
  beforeEach: () => seed(),
  play: async ({ canvasElement }) => {
    const request = await start(canvasElement, { hope: true });
    await obr.broadcast.sendMessage(rollResultChannel(ID), {
      rollId: request.rollId,
      result: { totalValue: 100 },
    });
    const body = within(canvasElement.ownerDocument.body);
    await expect(
      await body.findByText(/DicePlus liefert keine Einzelwürfel/),
    ).toBeVisible();
    await expect(obr.notification.show).not.toHaveBeenCalledWith(
      expect.anything(),
      "SUCCESS",
    );
    await expect(body.getByRole("button", { name: "Würfeln" })).toBeEnabled();
    await expect(
      body.getByText(/Der Hoffnungspunkt bleibt verbraucht/),
    ).toBeVisible();
  },
};
