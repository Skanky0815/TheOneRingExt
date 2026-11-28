import { createContext, useContext } from "react";
import type { PresentedRoll } from "./rollProtocol";

export const RollPresentationContext = createContext<(roll: PresentedRoll) => void>(() => {});
export const useRollPresentation = () => useContext(RollPresentationContext);
