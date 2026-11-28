import { describe, expect, it } from "vitest";
import { parsePublicRoll, RollInbox, type PresentedRoll } from "./rollProtocol";
import { evaluateRoll } from "./evaluateRoll";

const roll: PresentedRoll = {
  version: 1,
  rollId: "roll-1",
  roomId: "room-1",
  playerId: "player-1",
  playerName: "Held",
  label: "Athletik",
  timestamp: 1,
  visibility: "everyone",
  provider: "native",
  plan: {
    featDice: { count: 2, keep: "worst" },
    successDice: 2,
    targetNumber: 14,
    conditions: { weary: true, miserable: true },
  },
  dice: { featDice: ["gandalf", "eye"], successDice: [3, 6] },
};
describe("Öffentlicher TOR-Wurfvertrag", () => {
  it("übernimmt nur eine geprüfte Kopie und wertet sie deterministisch aus", () => {
    const parsed = parsePublicRoll(roll, "room-1")!;
    expect(parsed).toEqual(roll);
    expect(parsed.dice).not.toBe(roll.dice);
    expect(evaluateRoll(parsed.plan, parsed.dice)).toMatchObject({
      successful: false,
      reason: "miserable-eye",
      chosenFeatIndex: 1,
      total: 6,
    });
  });
  it.each([
    null,
    [],
    {},
    { ...roll, version: 2 },
    { ...roll, visibility: "self" },
    { ...roll, roomId: "room-2" },
    { ...roll, playerName: "" },
    { ...roll, playerName: "a".repeat(201) },
    { ...roll, provider: "other" },
    { ...roll, timestamp: NaN },
    { ...roll, dice: { featDice: ["gandalf"], successDice: [6, 6] } },
    { ...roll, dice: { featDice: [11, 12], successDice: [6, 6] } },
    { ...roll, dice: { featDice: ["eye", "gandalf"], successDice: [0, 7] } },
    { ...roll, plan: { ...roll.plan, featDice: { count: 2, keep: "single" } } },
    { ...roll, plan: { ...roll.plan, successDice: 101 } },
    {
      ...roll,
      plan: { ...roll.plan, conditions: { weary: "true", miserable: false } },
    },
  ])("ignoriert fremde, private oder ungültige Pakete: %j", (value) =>
    expect(parsePublicRoll(value, "room-1")).toBeNull(),
  );
  it("ignoriert Duplikate und hält nur eine begrenzte Menge IDs", () => {
    const inbox = new RollInbox();
    expect(inbox.receive(roll, "room-1")).toEqual(roll);
    expect(inbox.receive(roll, "room-1")).toBeNull();
    for (let i = 0; i < 200; i++)
      inbox.remember({ roomId: "room-1", rollId: String(i) });
    expect(inbox.receive(roll, "room-1")).toEqual(roll);
  });
});
