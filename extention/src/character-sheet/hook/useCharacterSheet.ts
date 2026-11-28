import { useContext } from "react";
import CharacterSheetContext from "../context/CharacterSheetContext.tsx";

export default function useCharacterSheet() {
  const context = useContext(CharacterSheetContext);
  if (!context) {
    throw new Error(
      "useCharacterSheet muss innerhalb eines CharacterSheetProvider verwendet werden",
    );
  }
  return context;
}
