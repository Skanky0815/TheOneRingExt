import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { requestDicePlusRoll } from "./dicePlusClient";
import type { RollRequest } from "./dicePlus";

const mock = vi.hoisted(() => {
  const callbacks = new Map<string, (event: { data: unknown }) => void>();
  const unsubscribe = vi.fn();
  return {
    callbacks,
    unsubscribe,
    obr: {
      isReady: true,
      broadcast: {
        onMessage: vi.fn(
          (channel: string, callback: (event: { data: unknown }) => void) => {
            callbacks.set(channel, callback);
            return () => {
              callbacks.delete(channel);
              unsubscribe(channel);
            };
          },
        ),
        sendMessage: vi.fn(async () => {}),
      },
    },
  };
});
vi.mock("@owlbear-rodeo/sdk", () => ({ default: mock.obr }));
const request: RollRequest = {
  rollId: "test-roll",
  playerId: "player",
  source: "tor",
  diceNotation: "1d12+2d6",
  rollTarget: "everyone",
  showResults: true,
  timestamp: 1,
};
const emit = (channel: string, data: unknown) =>
  mock.callbacks.get(channel)?.({ data });
beforeEach(() => {
  vi.clearAllMocks();
  mock.callbacks.clear();
  mock.obr.isReady = true;
  mock.obr.broadcast.sendMessage.mockResolvedValue(undefined);
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});
const expectCleanedUp = () => {
  expect(mock.callbacks.size).toBe(0);
  expect(mock.unsubscribe).toHaveBeenCalledTimes(2);
  expect(vi.getTimerCount()).toBe(0);
};

describe("DicePlus-Transport", () => {
  it("abonniert vor dem Senden und nimmt nur die passende Antwort an", async () => {
    mock.obr.broadcast.sendMessage.mockImplementationOnce(async () => {
      emit("tor/roll-result", { rollId: "fremd", result: { totalValue: 99 } });
      emit("tor/roll-result", {
        rollId: request.rollId,
        result: { totalValue: 15 },
      });
    });
    await expect(requestDicePlusRoll(request)).resolves.toMatchObject({
      result: { totalValue: 15 },
    });
    expect(mock.obr.broadcast.sendMessage).toHaveBeenCalledWith(
      "dice-plus/roll-request",
      request,
      { destination: "ALL" },
    );
    expectCleanedUp();
  });
  it("beendet ausbleibende Antworten und entfernt Listener und Timer", async () => {
    const pending = expect(
      requestDicePlusRoll(request, { timeoutMs: 100 }),
    ).rejects.toThrow("Keine Antwort");
    await vi.advanceTimersByTimeAsync(100);
    await pending;
    expectCleanedUp();
  });
  it("zeigt den dokumentierten DicePlus-Fehlerkanal an", async () => {
    const pending = expect(requestDicePlusRoll(request)).rejects.toThrow(
      "DicePlus: Ungültige Notation",
    );
    emit("tor/roll-error", { rollId: "fremd", error: "Ignorieren" });
    emit("tor/roll-error", {
      rollId: request.rollId,
      error: "Ungültige Notation",
    });
    await pending;
    expectCleanedUp();
  });
  it("räumt bei einem Sendefehler auf", async () => {
    mock.obr.broadcast.sendMessage.mockRejectedValueOnce(new Error("Network"));
    await expect(requestDicePlusRoll(request)).rejects.toThrow("gesendet");
    expectCleanedUp();
  });
  it("räumt bei Abbruch auf", async () => {
    const controller = new AbortController();
    const pending = expect(
      requestDicePlusRoll(request, { signal: controller.signal }),
    ).rejects.toMatchObject({ name: "AbortError" });
    controller.abort();
    await pending;
    expectCleanedUp();
  });
  it("sendet nichts bei bereits abgebrochenem Wurf oder fehlender SDK-Bereitschaft", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      requestDicePlusRoll(request, { signal: controller.signal }),
    ).rejects.toMatchObject({ name: "AbortError" });
    mock.obr.isReady = false;
    await expect(requestDicePlusRoll(request)).rejects.toThrow(
      "noch nicht bereit",
    );
    expect(mock.obr.broadcast.sendMessage).not.toHaveBeenCalled();
    expect(mock.callbacks.size).toBe(0);
  });
  it.each([null, {}, { totalValue: "15" }, { totalValue: Number.NaN }])(
    "weist ungültige passende Antworten zurück: %j",
    async (result) => {
      const pending = expect(requestDicePlusRoll(request)).rejects.toThrow(
        "ungültiges Würfelergebnis",
      );
      emit("tor/roll-result", { rollId: request.rollId, result });
      await pending;
      expectCleanedUp();
    },
  );
});
