import gandalf from "../../assets/img/dice/gandalf.svg";
import eye from "../../assets/img/dice/eye.svg";
import success from "../../assets/img/dice/success.svg";

export const DICE_SYMBOL_URLS = { gandalf, eye, success };
export type DiceSymbols = Record<
  keyof typeof DICE_SYMBOL_URLS,
  HTMLImageElement
>;
let pending: Promise<DiceSymbols> | undefined;

/** Decode before allocating textures; a failed load can be retried next roll. */
export function loadDiceSymbols(): Promise<DiceSymbols> {
  pending ??= Promise.all(
    Object.entries(DICE_SYMBOL_URLS).map(async ([name, url]) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      return [name, image] as const;
    }),
  )
    .then((entries) => Object.fromEntries(entries) as DiceSymbols)
    .catch(() => {
      pending = undefined;
      throw new Error(
        "Die Würfelsymbole konnten nicht geladen werden. Das Textergebnis bleibt gültig.",
      );
    });
  return pending;
}
