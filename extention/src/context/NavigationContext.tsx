import { confirmDiscardChanges } from "../hook/useUnsavedChanges";
import { createContext, type ReactNode, useState } from "react";

export type Site = "sheet" | "notes" | "characters" | "monsters";

interface NavigationContextValue {
  currentSite: Site;
  setCurrentSite: (site: Site) => void;
}

const NavigationContext = createContext<NavigationContextValue | undefined>(
  undefined,
);

export function NavigationContextProvider({
  children,
}: {
  children?: ReactNode;
}) {
  const [currentSite, setCurrentSite] = useState<Site>("sheet");

  return (
    <NavigationContext.Provider
      value={{
        currentSite,
        setCurrentSite: (site) => {
          if (site === currentSite || confirmDiscardChanges())
            setCurrentSite(site);
        },
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export default NavigationContext;
