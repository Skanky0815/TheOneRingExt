/** Reine Vorschauen: keine unbestätigten Fertigkeiten, Merkmale oder Schattenpfade. */
export type PreparedCalling = {
  name: string;
  image: string;
  originalName: string;
  description: string;
  rulebookPage: number;
};

// Alle sechs Grundberufungen sind nach dem Fotoabgleich freigeschaltet.
export const PREPARED_CALLINGS: readonly PreparedCalling[] = [];
