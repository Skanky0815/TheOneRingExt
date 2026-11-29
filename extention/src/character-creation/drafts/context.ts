import {
  createContext,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
  type Dispatch,
  type SetStateAction,
} from "react";
import type { DraftSession } from "./storage";
export const DraftContext = createContext<DraftSession | null>(null);
const noopSubscribe = () => () => {};
export function useDraftState<T>(
  key: string,
  initial: T | (() => T),
): [T, Dispatch<SetStateAction<T>>] {
  const session = useContext(DraftContext);
  const [fallback, setFallback] = useState(initial);
  const read = useCallback(
    () => (session?.has(key) ? (session.get(key) as T) : fallback),
    [session, key, fallback],
  );
  const value = useSyncExternalStore(session?.subscribe ?? noopSubscribe, read);
  const update = useCallback<Dispatch<SetStateAction<T>>>(
    (next) => {
      if (!session) {
        setFallback(next);
        return;
      }
      session.set(
        key,
        typeof next === "function" ? (next as (prev: T) => T)(read()) : next,
      );
    },
    [session, key, read],
  );
  return [value, session ? update : setFallback];
}
