import { useEffect, useRef, useState } from "react";
import { describeRoll, evaluateRoll } from "./evaluateRoll";
import { isAttributeRoll, type BoardRoll } from "./rollProtocol";
import "./diceStage.css";
import { loadDiceSymbols } from "./diceSymbols";

export function PhysicsDiceStage({
  roll,
  onClose,
}: {
  roll: BoardRoll;
  onClose: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [animation, setAnimation] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [state, setState] = useState("Würfel werden vorbereitet …");
  const [error, setError] = useState<string | null>(null);
  const attribute = isAttributeRoll(roll);
  const hasDice = roll.dice.featDice.length + roll.dice.successDice.length > 0;
  const result = attribute ? null : evaluateRoll(roll.plan, roll.dice);
  const summary = attribute
    ? `W6: ${roll.dice.successDice[0]} · Attributreihe ${roll.dice.successDice[0]}`
    : describeRoll(roll.label, result!);
  useEffect(() => {
    if (roll.dice.featDice.length + roll.dice.successDice.length === 0) return;
    const controller = new AbortController();
    let dispose: (() => void) | undefined;
    let active = true;
    void Promise.all([import("./dicePhysics"), import("./diceRenderer")])
      .then(async ([physics, renderer]) => {
        const [motion, symbols] = await Promise.all([
          physics.simulateDice(roll.dice, roll.rollId, controller.signal),
          loadDiceSymbols(),
        ]);
        if (!active || !host.current) return;
        const fail = () => {
          if (active)
            setError(
              "Die 3D-Ansicht ist nicht verfügbar. Das Textergebnis bleibt verbindlich.",
            );
        };
        dispose = renderer.replayDice(
          host.current,
          motion,
          animation,
          () => {
            if (active) setState("Würfel liegen");
          },
          fail,
          symbols,
        );
        if (active) {
          setError(null);
          setState(animation ? "Würfel rollen …" : "Würfel liegen");
        }
      })
      .catch((cause: unknown) => {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : "Die 3D-Ansicht ist nicht verfügbar.",
          );
      });
    return () => {
      active = false;
      controller.abort();
      dispose?.();
    };
  }, [roll, animation]);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [onClose]);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => {
      if (media.matches) setAnimation(false);
    };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  return (
    <section
      className="tor-dice-stage"
      aria-label="3D-Würfel auf dem Spielfeld"
    >
      <header className="tor-dice-heading">
        <div>
          <h2>
            {roll.playerName}: {roll.label}
            {roll.visibility === "self" ? " · privat" : ""}
          </h2>
          <span aria-live="polite">
            {roll.dice.featDice.length + roll.dice.successDice.length === 0
              ? "Keine Würfel nötig"
              : error
                ? "Textergebnis"
                : state}
          </span>
        </div>
        <button onClick={onClose} aria-label="Würfelfläche schließen">
          Schließen
        </button>
      </header>
      <div ref={host} className="tor-dice-canvas" aria-hidden="true" />
      <footer className="tor-dice-summary">
        <p role="status">{summary}</p>
        {hasDice && error && <p role="alert">{error}</p>}
        <ul aria-label="Einzelwürfel">
          {[
            ...roll.dice.featDice.map((value, index) => ({
              kind: "d12",
              value,
              index,
            })),
            ...roll.dice.successDice.map((value, index) => ({
              kind: "d6",
              value,
              index,
            })),
          ].map((die, i) => {
            const ignored =
              die.kind === "d6" &&
              !attribute &&
              roll.plan.conditions.weary &&
              Number(die.value) <= 3;
            const discarded =
              die.kind === "d12" && die.index !== result?.chosenFeatIndex;
            const label =
              die.value === "gandalf"
                ? "Gandalf"
                : die.value === "eye"
                  ? "Auge"
                  : die.value === 6 && die.kind === "d6"
                    ? "6 · Erfolgszeichen"
                    : String(die.value);
            return (
              <li
                key={i}
                className={ignored || discarded ? "tor-dice-muted" : ""}
              >
                {die.kind === "d12" ? "W12" : "W6"}: {label}
                {discarded ? " · verworfen" : ignored ? " · zählt 0" : ""}
              </li>
            );
          })}
        </ul>
        <label>
          <input
            type="checkbox"
            checked={animation}
            onChange={(event) => setAnimation(event.target.checked)}
          />{" "}
          Rollbewegung anzeigen
        </label>
        <small>
          Schließen, um die Karte wieder zu bedienen. Escape schließt ebenfalls.
        </small>
      </footer>
    </section>
  );
}
