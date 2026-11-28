import {
  Alert,
  Button,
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
  exportCharacters,
  importCharacters,
} from "./action/character.ts";
import OBR from "@owlbear-rodeo/sdk";
import type { Character } from "../character-sheet/context/CharacterSheetContext.tsx";
import { useEffect, useState } from "react";
import usePlayerScope from "../hook/usePlayerScope";
import { useCharacterChanges } from "../storage/changes";
import { Delete as DeleteIcon } from "@mui/icons-material";
import ValueInput from "../character-sheet/component/ValueInput.tsx";

export default function Characters() {
  const queryClient = useQueryClient();
  const { playerId, roomId } = usePlayerScope();
  useCharacterChanges();
  const [message, setMessage] = useState<{ severity: "error" | "success"; text: string } | null>(null);
  const onError = (error: Error) => setMessage({ severity: "error", text: error.message });
  const refresh = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ["characters", playerId] }),
    queryClient.invalidateQueries({ queryKey: ["character", playerId] }),
  ]);
  const importMutation = useMutation({
    mutationFn: async (file: File) => importCharacters(await file.text()),
    onSuccess: count => { setMessage({ severity: "success", text: `${count} Charaktere als neue Kopien importiert.` }); void refresh(); },
    onError,
  });
  const exportMutation = useMutation({
    mutationFn: exportCharacters,
    onSuccess: json => {
      const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url; link.download = "the-one-ring-charaktere.json";
      document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
      setMessage({ severity: "success", text: "JSON-Sicherung zum Download bereitgestellt." });
    },
    onError,
  });

  const { isLoading, data: characters, error, refetch } = useQuery({
    queryKey: ["characters", playerId, roomId],
    queryFn: fetchCharacters,
  });

  useEffect(() => {
    const selectedCharacter = characters?.find((c) => c.roomId === roomId);
    if (selectedCharacter) {
      OBR.player.setName(selectedCharacter.name);
    }
  }, [characters, roomId]);

  const changeActiveCharacterMutation = useMutation({
    mutationFn: changeCharacter,
    onError,
    onSuccess: () => {
      OBR.notification
        .show("Character erfolgreich gewechselt", "SUCCESS")
        .then(() =>
          refresh(),
        );
    },
  });

  const deleteCharacterMutation = useMutation({
    mutationFn: deleteCharacter,
    onError,
    onSuccess: () => {
      OBR.notification
        .show("Character erfolgreich gelöscht", "SUCCESS")
        .then(() => {
          refresh();
        });
    },
  });

  const handleChangeActiveCharacter = (character: Character) => {
    changeActiveCharacterMutation.mutate({
      id: character.id,
      roomId: roomId,
    });
  };

  const handleDeleteCharacter = (character: Character) => {
    if (character.roomId === roomId) {
      OBR.notification
        .show("Du kannst nicht deinen aktiven Charakter löschen", "ERROR")
        .then(() =>
          refresh(),
        );
    } else {
      deleteCharacterMutation.mutate(character.id);
    }
  };

  if (error) return <Stack spacing={2}><Alert severity="error">{error.message}</Alert><Button onClick={() => void refetch()}>Erneut versuchen</Button></Stack>;
  if (!characters || isLoading) {
    return <Loading />;
  }

  return (
    <Stack spacing={2}>
      <Typography variant="h1" sx={{ textAlign: "center" }}>
        Character Auswahl
      </Typography>

      {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}
      <Alert severity="info">Helden werden nur in diesem Browser gespeichert. JSON-Sicherungen ermöglichen Backups und Gerätewechsel. Importe werden als neue Kopien angelegt.</Alert>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
        <Button onClick={() => exportMutation.mutate()} disabled={characters.length === 0 || exportMutation.isPending} loading={exportMutation.isPending}>JSON exportieren</Button>
        <Button component="label" disabled={importMutation.isPending} loading={importMutation.isPending}>JSON importieren
          <input type="file" accept=".json,application/json" hidden onChange={event => {
            const file = event.target.files?.[0]; event.target.value = "";
            if (file) importMutation.mutate(file);
          }} />
        </Button>
      </Stack>
      {characters.length === 0 && <Typography>Noch keine Helden gespeichert. Erstelle einen Helden oder importiere eine JSON-Sicherung.</Typography>}
      <Stack direction="row" sx={{ justifyContent: "space-between" }}>
        <Stack direction="row" spacing={1}>
          <Typography variant="body1">Aktiver Charakter: </Typography>
          <Typography variant="h3">
            {characters.find((c) => c.roomId === roomId)?.name}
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
                character.roomId === roomId ? "#880000 solid 1px" : "none",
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
