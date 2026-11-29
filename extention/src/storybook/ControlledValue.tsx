import { useState, type ReactNode } from "react";

/** Lokale Interaktion auch im Test-Runner; der Aufrufer synchronisiert die Controls. */
export function ControlledValue<T>({
  value,
  onChange,
  children,
}: {
  value: T;
  onChange: (value: T) => void;
  children: (value: T, onChange: (value: T) => void) => ReactNode;
}) {
  const [current, setCurrent] = useState(value);
  return children(current, (next) => {
    setCurrent(next);
    onChange(next);
  });
}
