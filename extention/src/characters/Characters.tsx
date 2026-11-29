import { characterVersionNotice } from "../storage/characterVersion";
import { useAutoDismiss } from "../hook/useAutoDismiss";
import RefreshIcon from "@mui/icons-material/Refresh";
import { PortraitEditor } from "../portraits/PortraitEditor";
import {
  Alert,
  Button,
  ButtonBase,
  CardActions,
  Avatar,
  Card,
  CardContent,
  CardHeader,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import CreateCharacterButton from "../component/CreateCharacterButton.tsx";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CharacterLoading } from "../component/CharacterLoading";
import {
  changeCharacter,
  deleteCharacter,
  fetchCharacters,
  exportCharacters,
  importCharacters,
  savePortrait,
} from "./action/character.ts";
import OBR from "@owlbear-rodeo/sdk";
import type { Character } from "../character-sheet/context/CharacterSheetContext.tsx";
import { useEffect, useRef, useState } from "react";
import usePlayerScope from "../hook/usePlayerScope";
import { useCharacterChanges } from "../storage/changes";
import DeleteIcon from "@mui/icons-material/Delete";
import FileUploadOutlined from "@mui/icons-material/FileUploadOutlined";
import FileDownloadOutlined from "@mui/icons-material/FileDownloadOutlined";
import ValueInput from "../character-sheet/component/ValueInput.tsx";
import { ExtensionPageHeader } from "../component/ExtensionPageHeader";

export default function Characters() {
  return (
    <Stack spacing={2}>
      <ExtensionPageHeader title="Character Auswahl" />
      <CharactersContent />
    </Stack>
  );
}

function CharactersContent() {
  const queryClient = useQueryClient();
  const { playerId, roomId } = usePlayerScope();
  useCharacterChanges();
  const [message, setMessage] = useState<{
    severity: "error" | "success" | "warning";
    text: string;
  } | null>(null);
  useAutoDismiss(message, setMessage, message?.severity === "success");
  const onError = (error: Error) =>
    setMessage({ severity: "error", text: error.message });
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["characters", playerId] }),
      queryClient.invalidateQueries({ queryKey: ["character", playerId] }),
    ]);
  const importMutation = useMutation({
    mutationFn: async (file: File) => importCharacters(await file.text()),
    onSuccess: (count) => {
      setMessage({
        severity: "success",
        text: `${count} Charaktere als neue Kopien importiert.`,
      });
      void refresh();
    },
    onError,
  });
  const exportMutation = useMutation({
    mutationFn: exportCharacters,
    onSuccess: (json) => {
      const url = URL.createObjectURL(
        new Blob([json], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "the-one-ring-charaktere.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setMessage({
        severity: "success",
        text: "JSON-Sicherung zum Download bereitgestellt.",
      });
    },
    onError,
  });

  const {
    isLoading,
    data: characters,
    error,
    refetch,
  } = useQuery({
    queryKey: ["characters", playerId, roomId],
    queryFn: fetchCharacters,
  });

  useEffect(() => {
    const selectedCharacter = characters?.find((c) => c.roomId === roomId);
    if (selectedCharacter) {
      OBR.player.setName(selectedCharacter.name);
    }
  }, [characters, roomId]);

  const selecting = useRef(false);
  const tokenSelection = useRef<AbortController | null>(null);
  useEffect(() => () => tokenSelection.current?.abort(), [playerId, roomId]);
  const changeActiveCharacterMutation = useMutation({
    mutationFn: changeCharacter,
    onError,
    onSuccess: async (result) => {
      setMessage({
        severity: result.warning ? "warning" : "success",
        text:
          result.warning ??
          "Held ausgewählt und Token auf dem Spielfeld bereit.",
      });
      await refresh();
    },
    onSettled: () => {
      selecting.current = false;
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
    if (selecting.current) return;
    selecting.current = true;
    tokenSelection.current = new AbortController();
    changeActiveCharacterMutation.mutate({
      id: character.id,
      roomId: roomId,
      signal: tokenSelection.current.signal,
    });
  };

  const handleDeleteCharacter = (character: Character) => {
    if (character.roomId === roomId) {
      OBR.notification
        .show("Du kannst nicht deinen aktiven Charakter löschen", "ERROR")
        .then(() => refresh());
    } else {
      deleteCharacterMutation.mutate(character.id);
    }
  };

  if (error)
    return (
      <Stack spacing={2}>
        <Alert severity="error">{error.message}</Alert>
        <Button startIcon={<RefreshIcon />} onClick={() => void refetch()}>
          Erneut versuchen
        </Button>
      </Stack>
    );
  if (!characters || isLoading) {
    return <CharacterLoading showTitle={false} />;
  }

  return (
    <Stack spacing={2}>
      {message && (
        <Alert severity={message.severity} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}
      <Stack
        direction="row"
        spacing={2}
        useFlexGap
        sx={{
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: "center", minWidth: 0 }}
        >
          <Typography variant="body1">Aktiver Charakter:</Typography>
          <Typography variant="h3" sx={{ overflowWrap: "anywhere" }}>
            {characters.find((c) => c.roomId === roomId)?.name}
          </Typography>
        </Stack>
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          role="group"
          aria-label="Helden verwalten"
          sx={{ flexWrap: "wrap", maxWidth: "100%" }}
        >
          <CreateCharacterButton />
          <Button
            variant="outlined"
            startIcon={<FileUploadOutlined />}
            component="label"
            disabled={importMutation.isPending}
            loading={importMutation.isPending}
          >
            Import
            <input
              type="file"
              aria-label="JSON importieren"
              accept=".json,application/json"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) importMutation.mutate(file);
              }}
            />
          </Button>
          <Button
            variant="outlined"
            startIcon={<FileDownloadOutlined />}
            onClick={() => exportMutation.mutate()}
            disabled={characters.length === 0 || exportMutation.isPending}
            loading={exportMutation.isPending}
          >
            Export
          </Button>
        </Stack>
      </Stack>

      {characters.length === 0 && (
        <Typography>
          Noch keine Helden gespeichert. Erstelle einen Helden oder importiere
          eine JSON-Sicherung.
        </Typography>
      )}

      <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: "wrap" }}>
        {characters.map((character) => (
          <Card
            key={`${character.id}-character`}
            sx={{
              width: "300px",
              maxWidth: "100%",
              minWidth: 0,
              border:
                character.roomId === roomId ? "#880000 solid 1px" : "none",
            }}
          >
            <CardHeader
              avatar={
                <ButtonBase
                  aria-label={`Held ${character.name} über Porträt auswählen`}
                  disabled={changeActiveCharacterMutation.isPending}
                  onClick={() => handleChangeActiveCharacter(character)}
                  sx={{ borderRadius: "50%" }}
                >
                  <Avatar
                    src={character.portrait?.dataUrl}
                    alt={`Porträt von ${character.name}`}
                  >
                    {character.name.at(0)}
                  </Avatar>
                </ButtonBase>
              }
              title={
                <Typography variant="h3">
                  <ButtonBase
                    aria-label={`Held ${character.name} auswählen`}
                    disabled={changeActiveCharacterMutation.isPending}
                    onClick={() => handleChangeActiveCharacter(character)}
                    sx={{
                      font: "inherit",
                      color: "inherit",
                      textAlign: "left",
                    }}
                  >
                    {character.name}
                  </ButtonBase>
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
              {characterVersionNotice(character.dataVersion) && (
                <Alert severity="warning" sx={{ mb: 1 }}>
                  {characterVersionNotice(character.dataVersion)}
                </Alert>
              )}
              <Stack
                direction="row"
                spacing={{ xs: 1, sm: 5 }}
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
            <Divider />
            <CardActions
              role="group"
              aria-label={`Porträtaktionen für ${character.name}`}
              sx={{ p: 2 }}
            >
              <PortraitEditor
                culture={character.sheet.culture}
                calling={character.sheet.calling}
                compact
                portrait={character.portrait}
                name={character.name}
                disabled={changeActiveCharacterMutation.isPending}
                onChange={async (portrait) => {
                  await savePortrait(character.id, portrait);
                  await refresh();
                }}
              />
            </CardActions>
          </Card>
        ))}
      </Stack>
      <Alert severity="info">
        Helden werden nur in diesem Browser gespeichert. JSON-Sicherungen
        ermöglichen Backups und Gerätewechsel. Importe werden als neue Kopien
        angelegt.
      </Alert>
    </Stack>
  );
}
