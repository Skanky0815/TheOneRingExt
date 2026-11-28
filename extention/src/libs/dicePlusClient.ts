import OBR from "@owlbear-rodeo/sdk";
import { RollStartError } from "./rollErrors";
import {
  DICE_PLUS_CHANNELS,
  rollResultChannel,
  type RollRequest,
  type RollResult,
} from "./dicePlus";

export const DICE_PLUS_TIMEOUT_MS = 30_000;

/** Die Anfrage konnte nachweislich nicht gestartet werden. */
export class DicePlusStartError extends RollStartError {}

/** Transport für #10; die Regelauswertung bleibt vom Würfelanbieter getrennt. */
export async function requestDicePlusRoll(
  request: RollRequest,
  options: {
    signal?: AbortSignal;
    timeoutMs?: number;
  } = {},
): Promise<RollResult> {
  if (!OBR.isReady)
    throw new DicePlusStartError("Owlbear Rodeo ist noch nicht bereit.");
  return new Promise((resolve, reject) => {
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const listeners: (() => void)[] = [];
    const finish = (error: Error | null, result?: RollResult) => {
      if (settled) return;
      settled = true;
      if (timer !== undefined) clearTimeout(timer);
      options.signal?.removeEventListener("abort", abort);
      listeners.forEach((unsubscribe) => unsubscribe());
      if (error) reject(error);
      else resolve(result!);
    };
    const abort = () =>
      finish(new DOMException("Wurf abgebrochen.", "AbortError"));
    if (options.signal?.aborted) {
      abort();
      return;
    }
    try {
      // Vor dem Senden abonnieren, damit auch eine sofortige Antwort erfasst wird.
      listeners.push(
        OBR.broadcast.onMessage(rollResultChannel(request.source), (event) => {
          const data = event.data as Partial<RollResult> | null;
          if (!data || data.rollId !== request.rollId) return;
          if (
            typeof data.result?.totalValue !== "number" ||
            !Number.isFinite(data.result.totalValue)
          ) {
            finish(
              new Error(
                "DicePlus hat ein ungültiges Würfelergebnis geliefert.",
              ),
            );
            return;
          }
          finish(null, data as RollResult);
        }),
      );
      listeners.push(
        OBR.broadcast.onMessage(`${request.source}/roll-error`, (event) => {
          const data = event.data as {
            rollId?: unknown;
            error?: unknown;
          } | null;
          if (!data || data.rollId !== request.rollId) return;
          finish(
            new Error(
              typeof data.error === "string"
                ? `DicePlus: ${data.error}`
                : "DicePlus konnte den Wurf nicht ausführen.",
            ),
          );
        }),
      );
      options.signal?.addEventListener("abort", abort, { once: true });
      timer = setTimeout(
        () =>
          finish(
            new Error(
              "Keine Antwort von DicePlus. Bitte prüfen, ob DicePlus aktiviert ist, und erneut versuchen.",
            ),
          ),
        options.timeoutMs ?? DICE_PLUS_TIMEOUT_MS,
      );
      void Promise.resolve(
        OBR.broadcast.sendMessage(DICE_PLUS_CHANNELS.rollRequest, request, {
          destination: "ALL",
        }),
      ).catch(() =>
        finish(
          new DicePlusStartError(
            "Die Würfelanfrage konnte nicht an DicePlus gesendet werden.",
          ),
        ),
      );
    } catch {
      finish(
        new DicePlusStartError(
          "Die Würfelanfrage konnte nicht an DicePlus gesendet werden.",
        ),
      );
    }
  });
}
