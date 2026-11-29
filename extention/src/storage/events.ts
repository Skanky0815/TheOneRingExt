export const CHARACTER_CHANGE_EVENT = "the-one-ring/characters-changed";

export function notifyCharacterChange(playerId: string) {
  window.dispatchEvent(
    new CustomEvent(CHARACTER_CHANGE_EVENT, { detail: playerId }),
  );
  if (typeof BroadcastChannel !== "undefined") {
    const channel = new BroadcastChannel(CHARACTER_CHANGE_EVENT);
    channel.postMessage(playerId);
    channel.close();
  }
}
