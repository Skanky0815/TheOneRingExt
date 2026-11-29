import {
  Box,
  Card,
  CardContent,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";

export type CharacterLoadingVariant = "overview" | "editor" | "sheet";

/** Platzhalter ohne bedienbare Elemente, bis die Charakterdaten bereitstehen. */
export function CharacterLoading({
  variant = "overview",
  showTitle = true,
}: {
  variant?: CharacterLoadingVariant;
  showTitle?: boolean;
}) {
  const sheet = variant === "sheet";
  return (
    <Stack
      spacing={2}
      aria-busy="true"
      sx={{
        width: "100%",
        minWidth: 0,
        "@media (prefers-reduced-motion: reduce)": {
          "& .MuiSkeleton-root": { animation: "none" },
        },
      }}
    >
      <Typography role="status" variant="body2">
        {sheet ? "Charakterbogen wird geladen …" : "Helden werden geladen …"}
      </Typography>
      <Stack spacing={2} aria-hidden="true">
        {sheet ? (
          <>
            <Skeleton
              variant="text"
              width="60%"
              height={64}
              sx={{ mx: "auto" }}
            />
            <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                {Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} height={40} />
                ))}
              </Box>
              <Skeleton
                variant="circular"
                width={160}
                height={160}
                sx={{ flexShrink: 0, maxWidth: "40%" }}
              />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                {Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} height={40} />
                ))}
              </Box>
            </Stack>
            <Box
              sx={{
                display: "grid",
                gap: 2,
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(3, minmax(0, 1fr))",
                },
              }}
            >
              {Array.from({ length: 3 }, (_, index) => (
                <Stack key={index} spacing={2}>
                  <Skeleton variant="rounded" height={140} />
                  {Array.from({ length: 6 }, (_, row) => (
                    <Skeleton key={row} height={28} />
                  ))}
                </Stack>
              ))}
            </Box>
          </>
        ) : (
          <>
            {showTitle && (
              <Typography
                variant={variant === "editor" ? "h2" : "h1"}
                sx={{ textAlign: variant === "overview" ? "center" : "left" }}
              >
                {variant === "editor" ? "Meine Helden" : "Character Auswahl"}
              </Typography>
            )}
            <Stack direction="row" spacing={1}>
              {Array.from({ length: 3 }, (_, index) => (
                <Skeleton
                  key={index}
                  variant="rounded"
                  width={96}
                  height={36}
                />
              ))}
            </Stack>
            <Box
              sx={{
                display: "grid",
                gap: 2,
                gridTemplateColumns:
                  variant === "editor"
                    ? "repeat(auto-fit, minmax(min(100%, 280px), 1fr))"
                    : "repeat(auto-fill, minmax(min(100%, 300px), 300px))",
              }}
            >
              {Array.from({ length: 2 }, (_, index) => (
                <Card key={index}>
                  <CardContent>
                    <Stack spacing={2}>
                      <Stack
                        direction="row"
                        spacing={2}
                        sx={{ alignItems: "center" }}
                      >
                        <Skeleton
                          variant="circular"
                          width={40}
                          height={40}
                          sx={{ flexShrink: 0 }}
                        />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Skeleton width="70%" height={32} />
                          <Skeleton />
                        </Box>
                      </Stack>
                      <Skeleton
                        variant="rounded"
                        height={variant === "editor" ? 40 : 72}
                      />
                      <Skeleton variant="rounded" width={120} height={36} />
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Box>
            <Skeleton variant="rounded" height={64} />
          </>
        )}
      </Stack>
    </Stack>
  );
}
