import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import usePlayerScope from "../hook/usePlayerScope";

const EVENT = "the-one-ring/characters-changed";
export function notifyCharacterChange(playerId: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: playerId }));
  if (typeof BroadcastChannel !== "undefined") {
    const channel = new BroadcastChannel(EVENT);
    channel.postMessage(playerId);
    channel.close();
  }
}
/** Aktualisiert React Query auch bei Änderungen aus einem anderen Popover/Fenster. */
export function useCharacterChanges() {
  const client = useQueryClient();
  const { playerId } = usePlayerScope();
  useEffect(() => {
    const refresh = (changedPlayer: unknown) => {
      if (changedPlayer !== playerId) return;
      void client.invalidateQueries({ queryKey: ["characters", playerId] });
      void client.invalidateQueries({ queryKey: ["character", playerId] });
    };
    const onLocal = (event: Event) => refresh((event as CustomEvent).detail);
    window.addEventListener(EVENT, onLocal);
    window.addEventListener("focus", onFocus);
    function onFocus() {
      refresh(playerId);
    }
    const channel =
      typeof BroadcastChannel === "undefined"
        ? null
        : new BroadcastChannel(EVENT);
    if (channel) channel.onmessage = (event) => refresh(event.data);
    return () => {
      window.removeEventListener(EVENT, onLocal);
      window.removeEventListener("focus", onFocus);
      channel?.close();
    };
  }, [client, playerId]);
}
