import type { Monster } from "./catalog";

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("de")
    .replace(/ß/g, "ss");

export function filterMonsters(
  monsters: readonly Monster[],
  search: string,
  type: string,
) {
  const terms = normalize(search).trim().split(/\s+/).filter(Boolean);
  return monsters.filter(
    (monster) =>
      (!type || monster.type === type) &&
      terms.every((term) => normalize(monster.name).includes(term)),
  );
}
