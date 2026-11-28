import type { RollResult } from "../libs/dicePlus";

/** Fixture nach dem dokumentierten DicePlus-Gruppenvertrag, ohne TOR-Auswertung. */
export function dicePlusResponse(
  rollId: string,
  feat: number[],
  success: number[],
): RollResult {
  const groups = [
    {
      diceType: "d12",
      dice: feat.map((value) => ({ value, kept: true })),
      total: feat.reduce((a, b) => a + b, 0),
    },
    ...(success.length
      ? [
          {
            diceType: "d6",
            dice: success.map((value) => ({ value, kept: true })),
            total: success.reduce((a, b) => a + b, 0),
          },
        ]
      : []),
  ];
  return {
    rollId,
    result: {
      totalValue: groups.reduce((sum, group) => sum + group.total, 0),
      groups,
    },
  };
}
