import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import { Alert, Button, IconButton, Stack, Tooltip } from "@mui/material";
import OBR from "@owlbear-rodeo/sdk";
import { useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import usePlayerScope from "../../hook/usePlayerScope";
import { confirmDiscardChanges } from "../../hook/useUnsavedChanges";
import { ensureHeroToken, isHeroToken } from "../../portraits/heroToken";
import type { Character } from "../context/CharacterSheetContext";

export function SheetActions({ character }: { character?: Character }) {
  const { playerId, roomId } = usePlayerScope();
  return (
    <Actions
      key={`${playerId}:${roomId}:${character?.id ?? "empty"}`}
      character={character}
    />
  );
}

function Actions({ character }: { character?: Character }) {
  const { playerId, roomId } = usePlayerScope();
  const client = useQueryClient();
  const placement = useRef<AbortController | null>(null);
  const characterId = character?.id;
  const queryKey = ["hero-token", playerId, roomId, characterId];
  const status = useQuery({
    queryKey,
    enabled: !!character && OBR.isReady,
    retry: false,
    queryFn: async ({ signal }) => {
      const ready = await OBR.scene.isReady();
      signal.throwIfAborted();
      if (!ready) return { ready: false, present: false };
      const items = await OBR.scene.items.getItems();
      signal.throwIfAborted();
      return {
        ready: true,
        present: items.some((item) =>
          isHeroToken(item, character!.id, playerId),
        ),
      };
    },
  });
  useEffect(() => {
    if (!characterId || !OBR.isReady) return;
    const key = ["hero-token", playerId, roomId, characterId];
    const refresh = () => void client.invalidateQueries({ queryKey: key });
    const offItems = OBR.scene.items.onChange(refresh);
    const offReady = OBR.scene.onReadyChange(() => {
      client.setQueryData(key, { ready: false, present: false });
      refresh();
    });
    return () => {
      placement.current?.abort();
      offItems();
      offReady();
    };
  }, [characterId, playerId, roomId, client]);
  const place = useMutation({
    mutationFn: async () => {
      if (!character) throw new Error("Kein aktiver Charakter verfügbar.");
      const controller = new AbortController();
      placement.current = controller;
      await ensureHeroToken(character, controller.signal);
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey });
    },
  });
  const close = useMutation({ mutationFn: () => OBR.action.close() });
  const hint = !character
    ? "Wähle zuerst einen Charakter aus."
    : status.data?.present
      ? "Der Token dieses Charakters liegt bereits auf dem Spielfeld."
      : !status.data?.ready
        ? "Zum Platzieren muss eine Szene bereit sein."
        : "Token in der sichtbaren Kartenmitte platzieren.";
  const error = place.error ?? close.error ?? status.error;
  return (
    <Stack spacing={1}>
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: "center",
          justifyContent: "flex-end",
          flexWrap: "wrap",
        }}
      >
        <Tooltip title={hint} describeChild>
          <span>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              loading={place.isPending || status.isLoading}
              disabled={
                !OBR.isReady ||
                !character ||
                !status.data?.ready ||
                status.data.present ||
                !!status.error ||
                status.isFetching ||
                place.isPending
              }
              onClick={() => place.mutate()}
            >
              Token platzieren
            </Button>
          </span>
        </Tooltip>
        <Tooltip title="Charakterbogen schließen">
          <IconButton
            aria-label="Charakterbogen schließen"
            disabled={!OBR.isReady || close.isPending}
            onClick={() => {
              if (confirmDiscardChanges()) close.mutate();
            }}
          >
            <CloseIcon />
          </IconButton>
        </Tooltip>
      </Stack>
      {error && (
        <Alert
          severity="error"
          onClose={() => {
            place.reset();
            close.reset();
          }}
        >
          {error.message}
          {status.error && (
            <Button onClick={() => void status.refetch()}>
              Erneut versuchen
            </Button>
          )}
        </Alert>
      )}
    </Stack>
  );
}
