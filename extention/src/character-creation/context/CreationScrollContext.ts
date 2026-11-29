import { createContext } from "react";

export const CreationScrollContext = createContext<{
  enabled: boolean;
  mobile: boolean;
  onClose?: () => void | Promise<void>;
}>({
  enabled: false,
  mobile: false,
});
