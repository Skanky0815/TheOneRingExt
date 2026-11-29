import { Box, Stack, Typography } from "@mui/material";
import { useContext, useEffect, useRef, type ReactNode } from "react";

import { CreationScrollContext } from "../context/CreationScrollContext";
import { ExtensionCloseButton } from "../../component/ExtensionPageHeader";

/** Titel und Navigation bleiben sichtbar; nur die Auswahl dazwischen scrollt. */
export function CreationStepLayout({
  title,
  actions,
  children,
}: {
  title: string;
  actions: ReactNode;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const {
    enabled: scrollIntoView,
    mobile,
    onClose,
  } = useContext(CreationScrollContext);
  useEffect(() => {
    if (!scrollIntoView) return;
    if (mobile) {
      const frame = requestAnimationFrame(() =>
        root.current?.querySelector("h3")?.focus({ preventScroll: true }),
      );
      return () => cancelAnimationFrame(frame);
    }
    let frame: number;
    const reveal = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        root.current?.scrollIntoView({ block: "nearest" }),
      );
    };
    const stepper = root.current?.closest(".MuiStepper-root");
    const afterStepTransition = (event: Event) => {
      if (
        event.target instanceof HTMLElement &&
        event.target.classList.contains("MuiStepContent-transition")
      )
        reveal();
    };
    // Nachgeladene Schriften und veränderte Schrittbeschriftungen können den
    // aktuellen Bereich auch nach dem Ende der Aufklappanimation verschieben.
    const layout = new ResizeObserver(reveal);
    if (stepper) layout.observe(stepper);
    reveal();
    window.addEventListener("resize", reveal);
    stepper?.addEventListener("transitionend", afterStepTransition);
    return () => {
      cancelAnimationFrame(frame);
      layout.disconnect();
      window.removeEventListener("resize", reveal);
      stepper?.removeEventListener("transitionend", afterStepTransition);
    };
  }, [scrollIntoView, mobile]);

  return (
    <Stack
      ref={root}
      spacing={0}
      sx={{
        height: mobile ? "100%" : "min(720px, calc(100dvh - 160px))",
        minHeight: mobile ? 0 : 240,
        minWidth: 0,
        overflow: "hidden",
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: "center", flexShrink: 0 }}
      >
        <Typography
          variant="h3"
          tabIndex={mobile ? -1 : undefined}
          sx={{ flex: 1, minWidth: 0, mb: 0, py: 1 }}
        >
          {title}
        </Typography>
        {mobile && onClose && (
          <ExtensionCloseButton
            label="Charaktererstellung schließen"
            onClose={onClose}
          />
        )}
      </Stack>
      <Stack
        component="section"
        role="region"
        aria-label={`${title}: Auswahl`}
        tabIndex={0}
        spacing={2}
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          overflowX: "hidden",
          overscrollBehavior: "contain",
          scrollbarGutter: "stable",
          "& > *": { flexShrink: 0 },
          py: 1,
          pr: 1,
        }}
      >
        {children}
      </Stack>
      <Box
        sx={{
          flexShrink: 0,
          py: 1,
        }}
      >
        {actions}
      </Box>
    </Stack>
  );
}
