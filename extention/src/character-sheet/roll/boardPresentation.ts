import OBR from "@owlbear-rodeo/sdk";
import { EXTENSION_ID } from "../../libs/extension";
import type { PresentedRoll } from "./rollProtocol";

export const DICE_OVERLAY_ID = `${EXTENSION_ID}/dice-overlay`;
export const LOCAL_DICE_CHANNEL = `${EXTENSION_ID}/show-dice/v1`;
export const DICE_ACK_CHANNEL = `${EXTENSION_ID}/dice-ack/v1`;

/** An acknowledgement catches old/missing background manifests. Never reroll. */
export function presentOnBoard(
  roll: PresentedRoll,
  signal?: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      unsubscribe();
      signal?.removeEventListener("abort", abort);
      if (error) reject(error);
      else resolve();
    };
    const unsubscribe = OBR.broadcast.onMessage(
      DICE_ACK_CHANNEL,
      ({ data }) => {
        const ack = data as {
          rollId?: string;
          roomId?: string;
          ok?: boolean;
        } | null;
        if (ack?.rollId === roll.rollId && ack.roomId === roll.roomId)
          finish(
            ack.ok === true
              ? undefined
              : new Error("Würfelfläche konnte nicht geöffnet werden."),
          );
      },
    );
    const timer = setTimeout(
      () => finish(new Error("Würfelfläche antwortet nicht.")),
      4000,
    );
    const abort = () => finish(new Error("Würfelanzeige abgebrochen."));
    signal?.addEventListener("abort", abort, { once: true });
    if (signal?.aborted) {
      abort();
      return;
    }
    try {
      void Promise.resolve(
        OBR.broadcast.sendMessage(LOCAL_DICE_CHANNEL, roll, {
          destination: "LOCAL",
        }),
      ).catch(() =>
        finish(new Error("Würfelfläche konnte nicht geöffnet werden.")),
      );
    } catch {
      finish(new Error("Würfelfläche konnte nicht geöffnet werden."));
    }
  });
}

export async function openBoardOverlay(roll: PresentedRoll) {
  const [width, height] = await Promise.all([
    OBR.viewport.getWidth(),
    OBR.viewport.getHeight(),
  ]);
  const url = new URL(
    `${import.meta.env.BASE_URL}dice-overlay.html`,
    window.location.origin,
  );
  // Fragment remains client-side and isn't sent to GitHub Pages in HTTP requests.
  url.hash = encodeURIComponent(JSON.stringify(roll));
  await OBR.popover.close(DICE_OVERLAY_ID).catch(() => {});
  await OBR.popover.open({
    id: DICE_OVERLAY_ID,
    url: url.toString(),
    width: Math.max(280, Math.floor(width) - 16),
    height: Math.max(200, Math.floor(height) - 16),
    anchorReference: "POSITION",
    anchorPosition: { left: width / 2, top: height / 2 },
    anchorOrigin: { horizontal: "CENTER", vertical: "CENTER" },
    transformOrigin: { horizontal: "CENTER", vertical: "CENTER" },
    hidePaper: true,
    disableClickAway: true,
    marginThreshold: 0,
  });
}
