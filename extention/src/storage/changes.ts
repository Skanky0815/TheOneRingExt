import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import usePlayerScope from "../hook/usePlayerScope";

import { CHARACTER_CHANGE_EVENT as EVENT } from "./events";
export { notifyCharacterChange } from "./events";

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
