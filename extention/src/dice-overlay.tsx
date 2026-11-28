import { createRoot } from "react-dom/client";
import OBR from "@owlbear-rodeo/sdk";
import { PhysicsDiceStage } from "./character-sheet/roll/PhysicsDiceStage";
import { parseLocalRoll } from "./character-sheet/roll/rollProtocol";
import { DICE_OVERLAY_ID } from "./character-sheet/roll/boardPresentation";
import "./dice-overlay.css";

const root = createRoot(document.getElementById("root")!);
const close = () => {
  void OBR.popover.close(DICE_OVERLAY_ID).catch(() => window.close());
};
OBR.onReady(() => {
  try {
    const roll = parseLocalRoll(
      JSON.parse(decodeURIComponent(window.location.hash.slice(1))),
      OBR.room.id,
    );
    if (!roll) throw new Error("Ungültiger oder raumfremder Wurf.");
    root.render(<PhysicsDiceStage roll={roll} onClose={close} />);
  } catch {
    root.render(
      <div className="tor-overlay-error" role="alert">
        Der Wurf konnte nicht geladen werden.{" "}
        <button onClick={close}>Schließen</button>
      </div>,
    );
  }
});
