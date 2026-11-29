import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import OBR from "@owlbear-rodeo/sdk";

export function useMonsterAccess() {
  const client = useQueryClient();
  const player = OBR.isReady ? OBR.player.id : "";
  const room = OBR.isReady ? OBR.room.id : "";
  const key = ["monster-access", player, room];
  const query = useQuery({
    queryKey: key,
    enabled: OBR.isReady,
    retry: false,
    queryFn: async () => {
      const [role, sceneReady] = await Promise.all([
        OBR.player.getRole(),
        OBR.scene.isReady(),
      ]);
      return { role, sceneReady };
    },
  });
  useEffect(() => {
    if (!OBR.isReady) return;
    const refresh = () => {
      void client.invalidateQueries({
        queryKey: ["monster-access", player, room],
      });
      void client.invalidateQueries({
        queryKey: ["monster-token-info", player, room],
      });
    };
    const offPlayer = OBR.player.onChange(refresh);
    const offScene = OBR.scene.onReadyChange(refresh);
    return () => {
      offPlayer();
      offScene();
    };
  }, [client, player, room]);
  return query;
}
