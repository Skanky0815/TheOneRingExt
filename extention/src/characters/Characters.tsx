import {
  Avatar,
  Card,
  CardContent,
  CardHeader,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import CreateCharacterButton from "../component/CreateCharacterButton.tsx";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Loading from "../component/Loading.tsx";
import {
  changeCharacter,
  deleteCharacter,
  fetchCharacters,
} from "./action/character.ts";
import OBR from "@owlbear-rodeo/sdk";
import type { Character } from "../character-sheet/context/CharacterSheetContext.tsx";
import { useEffect } from "react";
import { Delete as DeleteIcon } from "@mui/icons-material";
import ValueInput from "../character-sheet/component/ValueInput.tsx";

export default function Characters() {
  const queryClient = useQueryClient();

  const { isLoading, data: characters } = useQuery({
    queryKey: ["characters"],
    queryFn: async () => {
      const response = await fetchCharacters();

      return response.data;
    },
  });

  useEffect(() => {
    const selectedCharacter = characters?.find((c) => c.roomId === OBR.room.id);
    if (selectedCharacter) {
      OBR.player.setName(selectedCharacter.name);
    }
  }, [characters]);

  const changeActiveCharacterMutation = useMutation({
    mutationFn: changeCharacter,
    onSuccess: () => {
      OBR.notification
        .show("Character erfolgreich gewechselt", "SUCCESS")
        .then(() =>
          queryClient.invalidateQueries({ queryKey: ["characters"] }),
        );
    },
  });

  const deleteCharacterMutation = useMutation({
    mutationFn: deleteCharacter,
    onSuccess: () => {
      OBR.notification
        .show("Character erfolgreich gelöscht", "SUCCESS")
        .then(() => {
          queryClient.invalidateQueries({ queryKey: ["characters"] });
        });
    },
  });

  const handleChangeActiveCharacter = (character: Character) => {
    changeActiveCharacterMutation.mutate({
      id: character.id,
      roomId: OBR.room.id,
    });
  };

  const handleDeleteCharacter = (character: Character) => {
    if (character.roomId === OBR.room.id) {
      OBR.notification
        .show("Du kannst nicht deinen aktiven Charakter löschen", "ERROR")
        .then(() =>
          queryClient.invalidateQueries({ queryKey: ["characters"] }),
        );
    } else {
      deleteCharacterMutation.mutate(character.id);
    }
  };

  if (!characters || isLoading) {
    return <Loading />;
  }

  return (
    <Stack spacing={2}>
      <Typography variant="h1" sx={{ textAlign: "center" }}>
        Character Auswahl
      </Typography>

      <Stack direction="row" sx={{ justifyContent: "space-between" }}>
        <Stack direction="row" spacing={1}>
          <Typography variant="body1">Aktiver Charakter: </Typography>
          <Typography variant="h3">
            {characters.find((c) => c.roomId === OBR.room.id)?.name}
          </Typography>
        </Stack>
        <CreateCharacterButton />
      </Stack>

      <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: "wrap" }}>
        {characters.map((character) => (
          <Card
            key={`${character.id}-character`}
            sx={{
              width: "300px",
              border:
                character.roomId === OBR.room.id ? "#880000 solid 1px" : "none",
            }}
          >
            <CardHeader
              avatar={<Avatar>{character.name.at(0)}</Avatar>}
              title={
                <Typography
                  variant="h3"
                  onClick={() => handleChangeActiveCharacter(character)}
                >
                  {character.name}
                </Typography>
              }
              subheader={`${character.sheet?.culture} - ${character.sheet?.calling}`}
              action={
                <Tooltip title="Den Charaker für immer löschen">
                  <IconButton
                    color="primary"
                    loading={deleteCharacterMutation.isPending}
                    onClick={() => handleDeleteCharacter(character)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              }
            />
            <CardContent>
              <Stack
                direction="row"
                spacing={5}
                sx={{ justifyContent: "center" }}
              >
                <ValueInput
                  value={character.sheet.strength}
                  label="Kraft"
                  disabled
                />
                <ValueInput
                  value={character.sheet.heart}
                  label="Mut"
                  disabled
                />
                <ValueInput
                  value={character.sheet.wits}
                  label="Verstand"
                  disabled
                />
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}
