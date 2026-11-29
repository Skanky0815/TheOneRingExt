import { describe, expect, it } from "vitest";
import { MONSTERS } from "./catalog";
import { filterMonsters } from "./filterMonsters";

describe("Monster suchen und filtern", () => {
  it("findet Namen unabhängig von Großschreibung, Akzenten und Wortreihenfolge", () => {
    expect(
      filterMonsters(MONSTERS, "  HAUPTLING   grosser ", "").map(
        ({ id }) => id,
      ),
    ).toEqual(["great-orc-chieftain"]);
    expect(filterMonsters(MONSTERS, "", "")).toEqual(MONSTERS);
    expect(filterMonsters(MONSTERS, "Drache", "")).toEqual([]);
  });

  it("kombiniert Namenssuche und Typ ohne andere Typen einzuschließen", () => {
    expect(
      filterMonsters(MONSTERS, "wachter", "Ork").map(({ id }) => id),
    ).toEqual(["orc-guard", "great-orc-bodyguard"]);
    expect(
      filterMonsters(MONSTERS, "rauber", "Troll").map(({ id }) => id),
    ).toEqual(["stone-troll-robber"]);
    expect(filterMonsters(MONSTERS, "soldat", "Troll")).toEqual([]);
    expect(filterMonsters(MONSTERS, "", "Troll")).toHaveLength(4);
  });

  it("ordnet alle vorhandenen Ork-Varianten einschließlich Bilwiss korrekt zu", () => {
    const orcs = MONSTERS.filter(({ type }) => type === "Ork");
    expect(orcs).toHaveLength(6);
    expect(orcs.map(({ id }) => id)).toContain("goblin-archer");
  });
});
