import { useContext } from "react";
import OwlbearContext from "../context/OwlbearContext";
export default function usePlayerScope() {
  const scope = useContext(OwlbearContext);
  if (!scope) throw new Error("Kein Owlbear-Spielerkontext verfügbar.");
  return scope;
}
