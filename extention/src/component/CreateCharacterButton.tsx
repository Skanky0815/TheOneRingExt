import OBR from "@owlbear-rodeo/sdk";
import { Button, Tooltip } from "@mui/material";
import { PersonAdd as PersonAddIcon } from "@mui/icons-material";
import { ID } from "../App.tsx";
import { useQueryClient } from "@tanstack/react-query";

export default function CreateCharacterButton() {
  const queryClient = useQueryClient();
  const handleNewCharacter = () => {
    OBR.popover
      .open({
        id: "character-create",
        url: "/charater-create.html",
        width: 1024,
        height: 768,
      })
      .then(() => {
        const unsubscribe = OBR.broadcast.onMessage(
          `${ID}/character-created`,
          () => {
            queryClient
              .invalidateQueries({ queryKey: ["characters"] })
              .then(() => {
                unsubscribe();
              });
          },
        );
      });
  };

  return (
    <Tooltip title="Neuen Charakter erstellen">
      <Button startIcon={<PersonAddIcon />} onClick={handleNewCharacter}>
        Neue
      </Button>
    </Tooltip>
  );
}
