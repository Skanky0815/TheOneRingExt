import { Avatar, Box } from "@mui/material";
import ring from "../assets/icon.svg";
import type { Portrait } from "./portrait";

export function PortraitRing({
  name,
  portrait,
}: {
  name: string;
  portrait?: Portrait | null;
}) {
  return (
    <Box
      sx={{
        position: "relative",
        width: 200,
        maxWidth: "100%",
        aspectRatio: "1",
        mx: "auto",
      }}
    >
      {portrait && (
        <Avatar
          src={portrait.dataUrl}
          alt={`Porträt von ${name}`}
          sx={{
            position: "absolute",
            top: "18%",
            left: "18%",
            width: "64%",
            height: "64%",
          }}
        >
          {name.at(0)}
        </Avatar>
      )}
      <Box
        component="img"
        src={ring}
        alt="The Ring Logo"
        sx={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          height: "100%",
          display: "block",
          pointerEvents: "none",
        }}
      />
    </Box>
  );
}
