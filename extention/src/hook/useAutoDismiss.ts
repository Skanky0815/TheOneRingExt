import { useEffect, type Dispatch, type SetStateAction } from "react";

/** Neue Meldungen erhalten ihre volle Anzeigezeit; alte Timer werden bereinigt. */
export function useAutoDismiss<T>(
  message: T | null,
  setMessage: Dispatch<SetStateAction<T | null>>,
  enabled = true,
) {
  useEffect(() => {
    if (message === null || !enabled) return;
    const timer = window.setTimeout(() => setMessage(null), 6000);
    return () => window.clearTimeout(timer);
  }, [message, setMessage, enabled]);
}
