import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "storybook/test";
import { CharacterSheetProvider } from "../context/CharacterSheetContext";
import useCharacterSheet from "../hook/useCharacterSheet";
import SkillRow from "../component/SkillRow";
import CurrentStatsBox from "../component/CurrentStatsBox";
import { character } from "../../storybook/fixtures";
import { resetStore, requests } from "../../storybook/characterStore";
import { RollStartError } from "../../libs/rollErrors";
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
  maxHope = 20,
  culture = character.sheet.culture,
} = {}) => (
  controlled.reset(),
  resetStore([
    {
      ...character,
      sheet: {
        ...character.sheet,
        hope: maxHope,
        culture,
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
  options: {
    hope?: boolean;
    illFavoured?: boolean;
    magical?: boolean;
    inspired?: boolean;
  } = {},
) => {
  const body = within(canvasElement.ownerDocument.body);
  await userEvent.click(
    await within(canvasElement).findByRole("button", { name: "Athletik" }),
  );
  if (options.magical)
    await userEvent.click(
      body.getByRole("checkbox", { name: /Magischen Erfolg verwenden/ }),
    );
  if (options.hope)
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
  if (options.inspired)
    await userEvent.click(
      body.getByRole("button", { name: "Inspiration verwenden" }),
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
        within(canvasElement).getByLabelText("Aktuelle Hoffnung"),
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

export const SchattenBenachteiligtNaechstenWurf: Story = {
  beforeEach: () => seed({ hope: 5, maxHope: 10 }),
  play: async ({ canvasElement }) => {
    const request = await start(canvasElement);
    await expect(request.plan.featDice).toEqual({ count: 1, keep: "single" });
    await updateCurrentStats(character.id, { shadow: 10 });
    await reply(
      canvasElement,
      request,
      [10],
      [4, 5],
      "Erfolg (19 / SW 12)",
      true,
    );
    const next = await start(canvasElement);
    await expect(next.plan.featDice).toEqual({ count: 2, keep: "worst" });
    await reply(
      canvasElement,
      next,
      [10, "eye"],
      [6, 6],
      "Auge bei Verzweifelt",
      false,
    );
  },
};

export const MagischMitInspiration: Story = {
  beforeEach: () => seed({ culture: "Elben aus Lindon", hope: 3, shadow: 1 }),
  play: async ({ canvasElement }) => {
    const request = await start(canvasElement, {
      magical: true,
      hope: true,
      inspired: true,
    });
    await expect(request.plan).toMatchObject({
      magical: true,
      hopeCost: 2,
      successDice: 4,
      featDice: { count: 0, keep: "none" },
      conditions: { miserable: false },
    });
    await reply(
      canvasElement,
      request,
      [],
      [1, 2, 3, 4],
      "Magischer Erfolg: automatisches Gelingen",
      true,
    );
    await waitFor(() =>
      expect(
        within(canvasElement).getByLabelText("Aktuelle Hoffnung"),
      ).toHaveValue(1),
    );
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    );
    const body = within(canvasElement.ownerDocument.body);
    await expect(
      body.getByRole("checkbox", { name: /Magischen Erfolg verwenden/ }),
    ).toBeDisabled();
    await waitFor(() =>
      expect(
        body.getByText("Elbengeschick ist bei Verzweifelt nicht verfügbar."),
      ).toBeVisible(),
    );
  },
};

export const MagischOhneWuerfel: Story = {
  beforeEach: () =>
    seed({ culture: "Elben aus Lindon", rank: 0, hope: 1, shadow: 0 }),
  play: async ({ canvasElement }) => {
    const request = await start(canvasElement, { magical: true });
    await expect(request.plan.hopeCost).toBe(1);
    await expect(request.plan.successDice).toBe(0);
    await reply(
      canvasElement,
      request,
      [],
      [],
      "Magischer Erfolg: automatisches Gelingen",
      true,
    );
    await waitFor(() =>
      expect(
        within(canvasElement).getByLabelText("Aktuelle Hoffnung"),
      ).toHaveValue(0),
    );
  },
};

export const MagischeKostenBeiStartfehlerZurueck: Story = {
  beforeEach: () => seed({ culture: "Elben aus Lindon", hope: 3, shadow: 0 }),
  play: async ({ canvasElement }) => {
    const request = await start(canvasElement, { magical: true, hope: true });
    await waitFor(() =>
      expect(
        within(canvasElement).getByLabelText("Aktuelle Hoffnung"),
      ).toHaveValue(1),
    );
    controlled.reject(
      request.rollId,
      new RollStartError("Wurf konnte nicht starten."),
    );
    const body = within(canvasElement.ownerDocument.body);
    await waitFor(() =>
      expect(body.getByText("Wurf konnte nicht starten.")).toBeVisible(),
    );
    await waitFor(() =>
      expect(
        within(canvasElement).getByLabelText("Aktuelle Hoffnung"),
      ).toHaveValue(3),
    );
    await expect(
      requests.filter((request) => request.method === "put"),
    ).toHaveLength(2);
  },
};
export const MagischeKostenBeiUnklaremFehlerBleiben: Story = {
  beforeEach: () => seed({ culture: "Elben aus Lindon", hope: 3, shadow: 0 }),
  play: async ({ canvasElement }) => {
    const request = await start(canvasElement, { magical: true, hope: true });
    controlled.reject(request.rollId, new Error("Wurfergebnis unklar."));
    await waitFor(() =>
      expect(
        within(canvasElement.ownerDocument.body).getByText(
          /Die beiden Hoffnungspunkte bleiben verbraucht/,
        ),
      ).toBeVisible(),
    );
    await expect(
      within(canvasElement).getByLabelText("Aktuelle Hoffnung"),
    ).toHaveValue(1);
  },
};
