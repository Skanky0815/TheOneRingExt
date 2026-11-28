import { startDiceBackground } from "./character-sheet/roll/diceBackground";
const stop = startDiceBackground();
window.addEventListener("pagehide", stop, { once: true });
