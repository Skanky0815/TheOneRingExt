import { createContext, useContext } from "react";

export const StandaloneContext = createContext(false);
export const useStandalone = () => useContext(StandaloneContext);
