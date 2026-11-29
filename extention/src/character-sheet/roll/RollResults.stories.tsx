import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "storybook/test";
import { CharacterSheetProvider } from "../context/CharacterSheetContext";
import useCharacterSheet from "../hook/useCharacterSheet";
import SkillRow from "../component/SkillRow";
import CurrentStatsBox from "../component/CurrentStatsBox";
import { character } from "../../storybook/fixtures";
import { resetStore } from "../../storybook/characterStore";
import { createControlledDice } from "../../storybook/controlledDice";
import type { FeatFace } from "./evaluateRoll";
import obr from "../../storybook/obr";
import { updateCurrentStats } from "../action/character";

const controlled = createControlledDice();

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
    <CharacterSheetProvider rollDice={controlled.roll}>
      <Probe />
    </CharacterSheetProvider>
  ),
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component:
          "Echter Probenablauf mit kontrollierten eigenen Einzelwürfeln mit benannten Sonderseiten. Die TOR-Auswertung wählt den Heldenwürfel selbst, ignoriert bei Erschöpft W6-Seiten 1–3 und berücksichtigt Verzweifelt vor dem Hoffnungseinsatz. Das korrigierte Ergebnis erscheint als Owlbear-Mitteilung (in Storybook geprüft, nicht als echtes Pop-up).",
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
} = {}) => (
  controlled.reset(),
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
  ])
);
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
  const previous = controlled.roll.mock.calls.length;
  await userEvent.click(
    body.getByRole("button", { name: "Öffentlich würfeln" }),
  );
  await waitFor(() =>
    expect(controlled.roll).toHaveBeenCalledTimes(previous + 1),
  );
  const [plan, metadata] = controlled.roll.mock.calls.at(-1)!;
  return { ...metadata, plan };
};
const reply = async (
  canvasElement: HTMLElement,
  request: Awaited<ReturnType<typeof start>>,
  feat: FeatFace[],
  success: number[],
  text: string,
  successful: boolean,
) => {
  controlled.resolve(request.rollId, { featDice: feat, successDice: success });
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
      ["gandalf"],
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
      ["eye"],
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
      ["eye"],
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
    await expect(request.plan.featDice).toEqual({ count: 2, keep: "best" });
    await expect(request.plan.successDice).toBe(2);
    await reply(
      canvasElement,
      request,
      ["eye", 10],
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
      ["gandalf", "eye"],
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
      ["eye"],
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
      ["eye"],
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
    controlled.resolve(request.rollId, { featDice: [], successDice: [] });
    const body = within(canvasElement.ownerDocument.body);
    await waitFor(() =>
      expect(body.getByText(/Würfelanzahl stimmt nicht/)).toBeVisible(),
    );
    await expect(obr.notification.show).not.toHaveBeenCalledWith(
      expect.anything(),
      "SUCCESS",
    );
    await expect(
      body.getByRole("button", { name: "Öffentlich würfeln" }),
    ).toBeEnabled();
    await expect(
      body.getByText(/Der Hoffnungspunkt bleibt verbraucht/),
    ).toBeVisible();
  },
};
