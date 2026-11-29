import { afterEach, describe, expect, it, vi } from "vitest";
const { listeners, sendMessage, openPopover, closePopover } = vi.hoisted(
  () => ({
    openPopover: vi.fn(async () => {}),
    closePopover: vi.fn(async () => {}),
    listeners: new Map<string, (message: { data: unknown }) => void>(),
    sendMessage: vi.fn<(...args: unknown[]) => Promise<void>>(async () => {}),
  }),
);
vi.mock("@owlbear-rodeo/sdk", () => ({
  default: {
    isReady: true,
    viewport: { getWidth: async () => 1200, getHeight: async () => 800 },
    popover: { open: openPopover, close: closePopover },
    room: { id: "room" },
    broadcast: {
      sendMessage,
      onMessage: (
        channel: string,
        callback: (message: { data: unknown }) => void,
      ) => {
        listeners.set(channel, callback);
        return () => listeners.delete(channel);
      },
    },
    notification: { show: vi.fn() },
  },
}));
import { startDiceBackground } from "./diceBackground";
import {
  presentOnBoard,
  openBoardOverlay,
  LOCAL_DICE_CHANNEL,
  DICE_ACK_CHANNEL,
} from "./boardPresentation";
import {
  TOR_ROLL_CHANNEL,
  type PresentedRoll,
  type AttributeRoll,
  parseLocalRoll,
  parsePublicRoll,
} from "./rollProtocol";
const roll: PresentedRoll = {
  version: 1,
  rollId: "one",
  roomId: "room",
  playerId: "hero",
  playerName: "Held",
  label: "Probe",
  timestamp: 1,
  visibility: "everyone",
  provider: "native",
  plan: {
    featDice: { count: 1, keep: "single" },
    successDice: 1,
    targetNumber: 14,
    conditions: { weary: false, miserable: false },
  },
  dice: { featDice: ["gandalf"], successDice: [6] },
};
afterEach(() => {
  listeners.clear();
  sendMessage.mockClear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  openPopover.mockClear();
  closePopover.mockClear();
});
describe("Würfel-Hintergrund", () => {
  it("zeigt genau einen privaten Attribut-W6 lokal, bestätigt ihn und ignoriert öffentliche Pakete", async () => {
    const attribute: AttributeRoll = {
      version: 1,
      provider: "native",
      kind: "attribute",
      visibility: "self",
      rollId: "attribute",
      roomId: "room",
      playerId: "hero",
      playerName: "Held",
      label: "Attributreihe",
      timestamp: 1,
      dice: { featDice: [], successDice: [6] },
    };
    expect(parseLocalRoll(attribute, "room")).toEqual(attribute);
    expect(parseLocalRoll(attribute, "other-room")).toBeNull();
    expect(parsePublicRoll(attribute, "room")).toBeNull();
    expect(
      parseLocalRoll({ ...attribute, visibility: "everyone" }, "room"),
    ).toBeNull();
    for (const dice of [
      { featDice: ["gandalf"], successDice: [6] },
      { featDice: [], successDice: [0] },
      { featDice: [], successDice: [7] },
      { featDice: [], successDice: [2.5] },
      { featDice: [], successDice: [1, 2] },
    ])
      expect(parseLocalRoll({ ...attribute, dice }, "room")).toBeNull();
    const open = vi.fn(async () => {});
    const stop = startDiceBackground(open);
    listeners.get(TOR_ROLL_CHANNEL)!({ data: attribute });
    expect(open).not.toHaveBeenCalled();
    listeners.get(LOCAL_DICE_CHANNEL)!({ data: attribute });
    listeners.get(LOCAL_DICE_CHANNEL)!({ data: attribute });
    await vi.waitFor(() =>
      expect(open).toHaveBeenCalledExactlyOnceWith(attribute),
    );
    expect(sendMessage).toHaveBeenCalledWith(
      DICE_ACK_CHANNEL,
      { roomId: "room", rollId: "attribute", ok: true },
      { destination: "LOCAL" },
    );
    stop();
  });
  it("empfängt Gruppenwürfe ohne Charakterbogen, dedupliziert und entfernt Listener", async () => {
    const open = vi.fn(async () => {});
    const stop = startDiceBackground(open);
    listeners.get(TOR_ROLL_CHANNEL)!({ data: roll });
    listeners.get(TOR_ROLL_CHANNEL)!({ data: roll });
    await vi.waitFor(() => expect(open).toHaveBeenCalledTimes(1));
    listeners.get(TOR_ROLL_CHANNEL)!({
      data: { ...roll, rollId: "private", visibility: "self" },
    });
    listeners.get(TOR_ROLL_CHANNEL)!({
      data: { ...roll, rollId: "wrong", roomId: "other" },
    });
    await Promise.resolve();
    expect(open).toHaveBeenCalledTimes(1);
    stop();
    expect(listeners.size).toBe(0);
  });
  it("bestätigt private Würfe ausschließlich lokal und meldet Öffnungsfehler", async () => {
    const open = vi.fn(async () => {
      throw Error("offline");
    });
    const stop = startDiceBackground(open);
    listeners.get(LOCAL_DICE_CHANNEL)!({
      data: { ...roll, visibility: "self" },
    });
    await vi.waitFor(() =>
      expect(sendMessage).toHaveBeenCalledWith(
        DICE_ACK_CHANNEL,
        { roomId: "room", rollId: "one", ok: false },
        { destination: "LOCAL" },
      ),
    );
    stop();
  });
  it("räumt Bestätigungslistener nach Erfolg, Zeitüberschreitung und Abbruch auf", async () => {
    vi.useFakeTimers();
    const done = presentOnBoard(roll);
    expect(sendMessage).toHaveBeenCalledWith(LOCAL_DICE_CHANNEL, roll, {
      destination: "LOCAL",
    });
    listeners.get(DICE_ACK_CHANNEL)!({
      data: { roomId: "room", rollId: "one", ok: true },
    });
    await done;
    expect(listeners.size).toBe(0);
    const timeout = expect(presentOnBoard(roll)).rejects.toThrow(
      "antwortet nicht",
    );
    await vi.advanceTimersByTimeAsync(4000);
    await timeout;
    expect(listeners.size).toBe(0);
    const controller = new AbortController();
    const aborted = expect(
      presentOnBoard(roll, controller.signal),
    ).rejects.toThrow("abgebrochen");
    controller.abort();
    await aborted;
    expect(listeners.size).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });
});

it("öffnet eine transparente Spielfeldfläche und hält private Werte im URL-Fragment", async () => {
  vi.stubGlobal("window", { location: { origin: "https://example.test" } });
  const privateRoll = { ...roll, visibility: "self" as const };
  await openBoardOverlay(privateRoll);
  const options = openPopover.mock.calls[0] as unknown as [
    { url: string; hidePaper: boolean; width: number; height: number },
  ];
  const url = new URL(options[0].url);
  expect(url.pathname).toBe("/dice-overlay.html");
  expect(url.search).toBe("");
  expect(JSON.parse(decodeURIComponent(url.hash.slice(1)))).toEqual(
    privateRoll,
  );
  expect(options[0]).toMatchObject({
    hidePaper: true,
    width: 1184,
    height: 784,
  });
  expect(closePopover).toHaveBeenCalledTimes(1);
});
