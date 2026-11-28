import OBR from "@owlbear-rodeo/sdk";
import { Button, Tooltip } from "@mui/material";
import { PersonAdd as PersonAddIcon } from "@mui/icons-material";
import { useCharacterChanges } from "../storage/changes";

export default function CreateCharacterButton() {
  useCharacterChanges();
  const handleNewCharacter = () => {
    void OBR.popover.open({
      id: "character-create",
      url: `${import.meta.env.BASE_URL}charater-create.html`,
      width: 1024,
      height: 768,
    }).catch(() => OBR.notification.show("Charaktererstellung konnte nicht geöffnet werden.", "ERROR"));
  };

  return (
    <Tooltip title="Neuen Charakter erstellen">
      <Button startIcon={<PersonAddIcon />} onClick={handleNewCharacter}>
        Neue
      </Button>
    </Tooltip>
  );
}
