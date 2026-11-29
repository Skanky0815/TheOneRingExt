import { useEffect, useRef } from "react";

const dirtyForms = new Set<object>();

/** Gemeinsamer Schutz für gleichzeitig geöffnete Formulare, etwa Name und Ressourcen. */
export function confirmDiscardChanges() {
  return (
    dirtyForms.size === 0 ||
    window.confirm("Ungespeicherte Änderungen verwerfen?")
  );
}

export function useUnsavedChanges(dirty: boolean) {
  const form = useRef({});
  useEffect(() => {
    if (!dirty) return;
    const token = form.current;
    dirtyForms.add(token);
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => {
      dirtyForms.delete(token);
      window.removeEventListener("beforeunload", beforeUnload);
    };
  }, [dirty]);
}
