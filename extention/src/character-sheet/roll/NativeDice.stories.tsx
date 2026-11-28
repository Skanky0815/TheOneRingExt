import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within, waitFor } from "storybook/test";
import { CharacterSheetProvider } from "../context/CharacterSheetContext";
import useCharacterSheet from "../hook/useCharacterSheet";
import SkillRow from "../component/SkillRow";
import CurrentStatsBox from "../component/CurrentStatsBox";
import { RollPresentationProvider, RollResultDialog } from "./RollPresentation";
import { ROLL_PROVIDERS, type DiceProvider } from "./rollProviders";
import { TOR_ROLL_CHANNEL, type PresentedRoll } from "./rollProtocol";
import { character } from "../../storybook/fixtures";
import store, { requests } from "../../storybook/characterStore";
import obr from "../../storybook/obr";
import { DICE_PLUS_CHANNELS } from "../../libs/dicePlus";

const controlledNative = fn<DiceProvider>(async (plan) => ({
  featDice: plan.featDice.count === 2 ? ["eye", "gandalf"] : ["gandalf"],
  successDice: Array.from(
    { length: plan.successDice },
    (_, i) => [6, 2, 5][i % 3],
  ),
}));
const providers = { ...ROLL_PROVIDERS, native: controlledNative };
function Probe() {
  const { character: hero } = useCharacterSheet();
  const skill = hero?.sheet.skills.strength.find(
    (skill) => skill.name === "Athletik",
  );
  return skill ? (
    <>
      <SkillRow skill={{ ...skill, favorite: true }} tn={14} />
      <CurrentStatsBox />
    </>
  ) : null;
}
const meta = {
  title: "Charakterbogen/Eigene Würfel",
  component: Probe,
  render: () => (
    <RollPresentationProvider>
      <CharacterSheetProvider providers={providers}>
        <Probe />
      </CharacterSheetProvider>
    </RollPresentationProvider>
  ),
  beforeEach: () => {
    controlledNative.mockClear();
  },
  parameters: {
    docs: {
      description: {
        component:
          "Eigene 3D-Würfel mit fest vorgegebenen Ergebnissen zur Prüfung der Darstellung und des echten Probenablaufs. Der Produktionsanbieter verwendet sichere Zufallszahlen; Animation und Empfang würfeln nicht erneut. Öffentliche Würfe teilen nur Plan und Einzelwürfel, private Würfe bleiben lokal.",
      },
    },
  },
} satisfies Meta<typeof Probe>;
export default meta;
type Story = StoryObj<typeof meta>;

const remote: PresentedRoll = {
  version: 1,
  rollId: "remote-1",
  roomId: "storybook-room",
  playerId: "other-player",
  playerName: "Gastheld",
  label: "Erkunden",
  timestamp: 1,
  visibility: "everyone",
  provider: "native",
  plan: {
    featDice: { count: 2, keep: "worst" },
    successDice: 2,
    targetNumber: 14,
    conditions: { weary: true, miserable: true },
  },
  dice: { featDice: ["gandalf", "eye"], successDice: [2, 6] },
};
async function openRoll(element: HTMLElement) {
  await userEvent.click(
    await within(element).findByRole("button", { name: "Athletik" }),
  );
  const body = within(element.ownerDocument.body);
  await expect(
    body.getByRole("combobox", { name: "Würfelanbieter" }),
  ).toHaveValue("native");
  return body;
}
export const PublicRoll: Story = {
  play: async ({ canvasElement }) => {
    const body = await openRoll(canvasElement);
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
    await userEvent.dblClick(body.getByRole("button", { name: "Würfeln" }));
    const dialog = await body.findByRole("dialog", {
      name: `${character.name}: Athletik`,
    });
    const result = within(dialog);
    await expect(result.getByRole("status")).toHaveTextContent(
      "Gandalf: automatischer Erfolg",
    );
    await expect(
      result.getByRole("figure", { name: "W12: Auge · verworfen" }),
    ).toBeVisible();
    await expect(
      result.getByRole("figure", { name: "W12: Gandalf" }),
    ).toBeVisible();
    await expect(controlledNative).toHaveBeenCalledTimes(1);
    const outgoing = obr.broadcast.sendMessage.mock.calls.filter(
      ([channel]) => channel === TOR_ROLL_CHANNEL,
    );
    await expect(outgoing).toHaveLength(1);
    await expect(outgoing[0][2]).toEqual({ destination: "REMOTE" });
    await expect(outgoing[0][1]).not.toHaveProperty("character");
    await expect(
      obr.broadcast.sendMessage.mock.calls.some(
        ([channel]) => channel === DICE_PLUS_CHANNELS.rollRequest,
      ),
    ).toBe(false);
    await userEvent.click(result.getByRole("button", { name: "Schließen" }));
    await expect(
      (await store.list("storybook-player"))[0].sheet.currentStats.hope,
    ).toBe(character.sheet.currentStats.hope - 1);
    await expect(
      requests.filter((request) => request.method === "put"),
    ).toHaveLength(1);
  },
};
export const PrivateRoll: Story = {
  play: async ({ canvasElement }) => {
    const body = await openRoll(canvasElement);
    await userEvent.selectOptions(
      body.getByRole("combobox", { name: "Sichtbarkeit" }),
      "self",
    );
    await userEvent.click(body.getByRole("button", { name: "Würfeln" }));
    const dialog = await body.findByRole("dialog", {
      name: `${character.name}: Athletik · privat`,
    });
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(
      obr.broadcast.sendMessage.mock.calls.filter(
        ([channel]) => channel === TOR_ROLL_CHANNEL,
      ),
    ).toHaveLength(0);
    await expect(controlledNative).toHaveBeenCalledTimes(1);
  },
};
export const ReceiveWithoutReroll: Story = {
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByRole("button", { name: "Athletik" });
    const body = within(canvasElement.ownerDocument.body);
    await obr.broadcast.sendMessage(TOR_ROLL_CHANNEL, remote);
    const dialog = await body.findByRole("dialog", {
      name: "Gastheld: Erkunden",
    });
    await expect(within(dialog).getByRole("status")).toHaveTextContent(
      "Auge bei Verzweifelt: automatischer Fehlschlag",
    );
    await waitFor(() =>
      expect(
        within(dialog).getByRole("figure", { name: "W6: 2 · zählt 0" }),
      ).toBeVisible(),
    );
    await expect(controlledNative).not.toHaveBeenCalled();
    await expect(
      requests.filter((request) => request.method === "put"),
    ).toHaveLength(0);
    await expect(obr.broadcast.sendMessage).toHaveBeenCalledTimes(1);
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Schließen" }),
    );
    await obr.broadcast.sendMessage(TOR_ROLL_CHANNEL, remote);
    await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
  },
};
export const ShareFailureDoesNotReroll: Story = {
  play: async ({ canvasElement }) => {
    const body = await openRoll(canvasElement);
    const send = obr.broadcast.sendMessage.getMockImplementation()!;
    obr.broadcast.sendMessage.mockImplementation(
      async (channel, data, options) => {
        if (channel === TOR_ROLL_CHANNEL) throw new Error("Offline");
        return send(channel, data, options);
      },
    );
    try {
      await userEvent.click(body.getByRole("button", { name: "Würfeln" }));
      await expect(await body.findByRole("alert")).toHaveTextContent(
        "Bitte nicht erneut würfeln",
      );
      await expect(controlledNative).toHaveBeenCalledTimes(1);
    } finally {
      obr.broadcast.sendMessage.mockImplementation(send);
    }
  },
};
export const TextFallback: Story = {
  beforeEach: () => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof original;
    return () => {
      HTMLCanvasElement.prototype.getContext = original;
    };
  },
  render: () => <RollResultDialog roll={remote} onClose={fn()} />,
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await expect(
      await body.findByRole("figure", { name: "W12: Auge" }),
    ).toHaveTextContent("Auge");
    await expect(body.getByRole("status")).toHaveTextContent("Fehlschlag");
    await expect(
      canvasElement.ownerDocument.querySelector("canvas"),
    ).toBeNull();
  },
};
export const Narrow: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
  render: () => (
    <RollResultDialog
      roll={{
        ...remote,
        plan: { ...remote.plan, successDice: 12 },
        dice: {
          ...remote.dice,
          successDice: Array.from({ length: 12 }, (_, i) => (i % 6) + 1),
        },
      }}
      onClose={fn()}
    />
  ),
  play: async ({ canvasElement }) => {
    const dialog = await within(canvasElement.ownerDocument.body).findByRole(
      "dialog",
    );
    await expect(dialog.scrollWidth).toBeLessThanOrEqual(dialog.clientWidth);
  },
};

export const ReducedMotion: Story = {
  beforeEach: () => {
    const original = window.matchMedia;
    window.matchMedia = (query) => {
      const result = original.call(window, query);
      if (query === "(prefers-reduced-motion: reduce)")
        Object.defineProperty(result, "matches", { value: true });
      return result;
    };
    return () => {
      window.matchMedia = original;
    };
  },
  render: () => <RollResultDialog roll={remote} onClose={fn()} />,
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const animation = await body.findByRole("switch", {
      name: "Würfel animieren",
    });
    await expect(animation).toBeDisabled();
    await expect(animation).not.toBeChecked();
    await expect(
      body.getByRole("figure", { name: "W12: Auge" }),
    ).toBeInTheDocument();
  },
};
