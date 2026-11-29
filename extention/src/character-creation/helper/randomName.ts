import type { Culture } from "../../assets/Cultuers";
export type NameGender = "random" | "male" | "female";

export function randomCharacterName(
  names: NonNullable<Culture["names"]>,
  gender: NameGender = "random",
  next = () => crypto.getRandomValues(new Uint32Array(1))[0],
): string {
  const pick = <T>(values: readonly T[]): T => {
    if (!values.length)
      throw new Error("Für diese Auswahl sind keine Namen hinterlegt.");
    const limit = Math.floor(0x1_0000_0000 / values.length) * values.length;
    for (let i = 0; i < 128; i++) {
      const value = next();
      if (!Number.isSafeInteger(value) || value < 0 || value >= 0x1_0000_0000)
        throw new Error("Die Zufallsquelle liefert ungültige Werte.");
      if (value < limit) return values[value % values.length];
    }
    throw new Error("Es konnte kein zufälliger Name ermittelt werden.");
  };
  const list = gender === "random" ? pick(["male", "female"] as const) : gender;
  const first = pick(names[list]);
  return names.family === undefined ? first : `${first} ${pick(names.family)}`;
}
