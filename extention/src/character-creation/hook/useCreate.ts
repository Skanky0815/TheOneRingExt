import { useContext } from "react";
import CreateContext from "../context/CreateContext.tsx";

export default function useCreate() {
  const context = useContext(CreateContext);
  if (!context) {
    throw new Error(
      "useCreate muss innerhalb eines CreateContextProviders verwendet werden",
    );
  }
  return context;
}
