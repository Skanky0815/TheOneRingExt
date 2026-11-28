import { createContext, useEffect, useState, type ReactNode } from "react";
import { Alert } from "@mui/material";
import OBR from "@owlbear-rodeo/sdk";
import Loading from "../component/Loading";
import { getPlayerScope } from "../libs/playerScope";

const OwlbearContext = createContext<ReturnType<typeof getPlayerScope> | null>(
  null,
);
export default OwlbearContext;

export function OwlbearContextProvider({ children }: { children: ReactNode }) {
  const [scope, setScope] = useState(() =>
    OBR.isReady ? getPlayerScope() : null,
  );
  useEffect(() => {
    let cancelled = false;
    if (OBR.isAvailable)
      OBR.onReady(() => {
        if (!cancelled) setScope(getPlayerScope());
      });
    return () => {
      cancelled = true;
    };
  }, []);
  if (!scope)
    return OBR.isAvailable ? (
      <Loading />
    ) : (
      <Alert severity="info">
        Bitte die Erweiterung in Owlbear Rodeo öffnen.
      </Alert>
    );
  return (
    <OwlbearContext.Provider value={scope}>{children}</OwlbearContext.Provider>
  );
}
