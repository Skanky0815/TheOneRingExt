import { fn } from "storybook/test";
import type { DiceProvider } from "../character-sheet/roll/rollProviders";
import type { TorDice } from "../character-sheet/roll/evaluateRoll";

/** Pauses local rolls so stories can verify snapshots, costs and failures. */
export function createControlledDice() {
  const pending = new Map<
    string,
    { resolve: (dice: TorDice) => void; reject: (error: Error) => void }
  >();
  const roll = fn<DiceProvider>(
    (_plan, metadata, { signal }) =>
      new Promise((resolve, reject) => {
        const abort = () =>
          finish(new DOMException("Wurf abgebrochen.", "AbortError"));
        const finish = (error?: Error, dice?: TorDice) => {
          signal.removeEventListener("abort", abort);
          pending.delete(metadata.rollId);
          if (error) reject(error);
          else resolve(dice!);
        };
        pending.set(metadata.rollId, {
          resolve: (dice) => finish(undefined, dice),
          reject: (error) => finish(error),
        });
        signal.addEventListener("abort", abort, { once: true });
        if (signal.aborted) abort();
      }),
  );
  return {
    roll,
    resolve: (id: string, dice: TorDice) => pending.get(id)!.resolve(dice),
    reject: (id: string, error: Error) => pending.get(id)!.reject(error),
    reset: () => {
      for (const entry of pending.values())
        entry.reject(new DOMException("Wurf abgebrochen.", "AbortError"));
      roll.mockClear();
    },
  };
}
