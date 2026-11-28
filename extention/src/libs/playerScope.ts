import OBR from "@owlbear-rodeo/sdk";
export function getPlayerScope() {
  if (!OBR.isReady) throw new Error("Owlbear Rodeo ist noch nicht bereit.");
  return { playerId: OBR.player.id, roomId: OBR.room.id };
}
