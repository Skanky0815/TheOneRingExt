/**
 * Integrations-Kontrakt mit der externen DicePlus-Extension.
 *
 * Wir senden `roll-request`/`isReady` an DicePlus und empfangen das Ergebnis
 * auf einem eigenen, an unsere Extension-ID gebundenen Kanal.
 */

/** Kanäle, die DicePlus bereitstellt (ausgehend von uns). */
export const DICE_PLUS_CHANNELS = {
  isReady: "dice-plus/isReady",
  rollRequest: "dice-plus/roll-request",
} as const;

/** Kanal-Name für eingehende Ergebnisse, abhängig von der eigenen Extension-ID. */
export const rollResultChannel = (id: string) => `${id}/roll-result`;

/** Anfrage, ob DicePlus geladen und bereit ist. */
export interface IsReadyRequest {
  requestId: string;
  timestamp: number;
}

/** Antwort von DicePlus auf eine `IsReadyRequest`. */
export interface IsReadyResponse {
  requestId: string;
  ready: boolean;
}

/** Wer das Ergebnis eines Wurfs sehen soll. */
export type RollTarget = "everyone" | "self";

/** Wurf-Anfrage an DicePlus. */
export interface RollRequest {
  rollId: string;
  playerId: string;
  playerName?: string;
  rollTarget: RollTarget;
  diceNotation: string;
  showResults: boolean;
  timestamp: number;
  source: string;
}

/** Dokumentierte DicePlus-Einzelergebnisse; zusätzliche Metadaten werden nicht benötigt. */
export interface DicePlusDie {
  value: number;
  kept: boolean;
}
export interface DicePlusGroup {
  diceType: string;
  dice: DicePlusDie[];
  total: number;
  isNegative?: boolean;
  isCondensed?: boolean;
  condensedCount?: number;
}

/** Ergebnis eines Wurfs, das DicePlus auf `rollResultChannel(id)` zurücksendet. */
export interface RollResult {
  rollId: string;
  result: {
    totalValue: number;
    // Optional für alte numerische Aufrufer; für TOR-Proben zwingend erforderlich.
    groups?: DicePlusGroup[];
  };
}
