import { useEffect } from "react";
import { Alert, Box, Button, Skeleton, Stack, Typography } from "@mui/material";
import Close from "@mui/icons-material/Close";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import OBR from "@owlbear-rodeo/sdk";
import { useMonsterAccess } from "./useMonsterAccess";
import { monsterForToken, MONSTER_INFO_ID } from "./monsterTokens";
import { MonsterDetails } from "./MonsterDetails";

export function MonsterTokenInfo({ tokenId }: { tokenId: string }) {
  const access = useMonsterAccess();
  const client = useQueryClient();
  const room = OBR.room.id;
  const player = OBR.player.id;
  const ready = access.data?.sceneReady;
  const token = useQuery({
    queryKey: ["monster-token-info", player, room, tokenId],
    enabled: !!ready && !!tokenId,
    retry: false,
    queryFn: async () => {
      const item = (await OBR.scene.items.getItems([tokenId]))[0];
      const monster = monsterForToken(item);
      if (!monster)
        throw new Error(
          "Dieser Token ist nicht mehr vorhanden oder gehört zu keinem bekannten Monster.",
        );
      return monster;
    },
  });
  useEffect(() => {
    if (!ready) return;
    return OBR.scene.items.onChange(() => {
      void client.invalidateQueries({
        queryKey: ["monster-token-info", player, room, tokenId],
      });
    });
  }, [client, player, room, ready, tokenId]);
  const close = (
    <Button
      aria-label="Monster-Info schließen"
      onClick={() => void OBR.popover.close(MONSTER_INFO_ID)}
    >
      <Close />
    </Button>
  );
  const showDetails = !!token.data && !!ready && !access.error && !token.error;
  return (
    <Stack spacing={2} sx={{ p: 2 }}>
      {!showDetails && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Typography variant="h2" component="h1">
            Monster-Info
          </Typography>
          {close}
        </Box>
      )}
      {access.error || token.error ? (
        <Alert severity="error">{(access.error || token.error)?.message}</Alert>
      ) : !tokenId ? (
        <Alert severity="warning">Keine Token-Zuordnung übergeben.</Alert>
      ) : access.data && !ready ? (
        <Alert severity="info">Keine bereite Szene verfügbar.</Alert>
      ) : access.isPending || token.isPending ? (
        <Skeleton variant="rounded" height={240} />
      ) : (
        token.data && (
          <MonsterDetails
            monster={token.data}
            isGameMaster={access.data?.role === "GM"}
            action={close}
          />
        )
      )}
    </Stack>
  );
}
