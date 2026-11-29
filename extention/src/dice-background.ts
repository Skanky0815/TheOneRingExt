import { startDiceBackground } from "./character-sheet/roll/diceBackground";
import { startMonsterContextMenu } from "./monsters/monsterTokens";
const stop = startDiceBackground();
const stopMonsters = startMonsterContextMenu();
window.addEventListener("pagehide", stop, { once: true });
window.addEventListener("pagehide", stopMonsters, { once: true });
