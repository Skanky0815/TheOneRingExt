import champion from "./img/illustrations/champion.webp";
import scholar from "./img/illustrations/scholar.webp";
import treasureHunter from "./img/illustrations/treasure-hunter.webp";
import warden from "./img/illustrations/warden.webp";
import captain from "./img/illustrations/captain.webp";
import messenger from "./img/illustrations/messenger.webp";

// Darstellungsdaten bleiben außerhalb gespeicherter Berufungs-/Charakterdaten.
export const CALLING_ILLUSTRATIONS: Readonly<Record<string, string>> = {
  Befehlshaber: captain,
  Bote: messenger,
  Streiter: champion,
  Gelehrter: scholar,
  Schatzsucher: treasureHunter,
  Hüter: warden,
};
