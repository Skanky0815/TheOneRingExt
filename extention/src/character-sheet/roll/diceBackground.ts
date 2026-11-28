import OBR from "@owlbear-rodeo/sdk";
import {
  DICE_ACK_CHANNEL,
  LOCAL_DICE_CHANNEL,
  openBoardOverlay,
} from "./boardPresentation";
import {
  parseLocalRoll,
  parsePublicRoll,
  RollInbox,
  TOR_ROLL_CHANNEL,
  type PresentedRoll,
} from "./rollProtocol";

/** Background stays alive when the character popover is closed. */
export function startDiceBackground(open = openBoardOverlay) {
  const inbox = new RollInbox();
  let active = true;
  let queue = Promise.resolve();
  const subscriptions: (() => void)[] = [];
  const enqueue = (roll: PresentedRoll, acknowledge: boolean) => {
    if (roll.provider !== "native") return;
    if (!inbox.remember(roll)) return;
    queue = queue
      .then(async () => {
        if (!active) return;
        let ok = true;
        try {
          await open(roll);
        } catch {
          ok = false;
        }
        if (!active) return;
        if (acknowledge) {
          await OBR.broadcast
            .sendMessage(
              DICE_ACK_CHANNEL,
              { roomId: roll.roomId, rollId: roll.rollId, ok },
              { destination: "LOCAL" },
            )
            .catch(() => {});
        } else if (!ok) {
          await OBR.notification.show(
            "Ein Gruppenwurf konnte nicht angezeigt werden.",
            "WARNING",
          );
        }
      })
      .catch(() => {});
  };
  const subscribe = () => {
    if (!active || subscriptions.length) return;
    subscriptions.push(
      OBR.broadcast.onMessage(LOCAL_DICE_CHANNEL, ({ data }) => {
        const roll = parseLocalRoll(data, OBR.room.id);
        if (roll) enqueue(roll, true);
      }),
      OBR.broadcast.onMessage(TOR_ROLL_CHANNEL, ({ data }) => {
        const roll = parsePublicRoll(data, OBR.room.id);
        if (roll) enqueue(roll, false);
      }),
    );
  };
  if (OBR.isReady) subscribe();
  else OBR.onReady(subscribe);
  return () => {
    active = false;
    subscriptions.forEach((unsubscribe) => unsubscribe());
  };
}
