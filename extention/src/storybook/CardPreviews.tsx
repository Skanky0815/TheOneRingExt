import { Box } from "@mui/material";
import type { ComponentProps } from "react";
import { Cultures, type Culture } from "../assets/Cultuers";
import { Callings, type Calling } from "../assets/Callings";
import { PATRONS, type Patron } from "../assets/Patrons";
import { PREPARED_CULTURES } from "../assets/PreparedCultures";
import { PREPARED_CALLINGS } from "../assets/PreparedCallings";
import { PREPARED_PATRONS } from "../assets/PreparedPatrons";
import { CultureCard } from "../character-creation/components/CultureCard";
import { CallingCard } from "../character-creation/components/CallingCard";
import PatronCard from "../character-creation/components/PatronCard";
import { UnavailableCultureCard } from "../character-creation/components/UnavailableCultureCard";
import { PreparedCallingCard } from "../character-creation/components/PreparedCallingCard";
import { PreparedPatronCard } from "../character-creation/components/PreparedPatronCard";
import { SelectionIllustration } from "../character-creation/components/SelectionIllustration";

export const cultureOptions = [...Cultures, ...PREPARED_CULTURES].map(
  (item) => item.name,
);
export const callingOptions = [...Callings, ...PREPARED_CALLINGS].map(
  (item) => item.name,
);
export const patronOptions = [...PATRONS, ...PREPARED_PATRONS].map(
  (item) => item.name,
);

// Primitive story args give Storybook Controls stable dropdown values. The real
// cards retain their object props, including synthetic error cases in stories.
export function CulturePreview({
  culture,
  ...props
}: Omit<ComponentProps<typeof CultureCard>, "culture"> & {
  culture: string | Culture;
}) {
  const available =
    typeof culture === "string"
      ? Cultures.find((item) => item.name === culture)
      : culture;
  if (available)
    return (
      <CultureCard
        key={`${available.name}:${JSON.stringify(props.initialChoices)}`}
        culture={available}
        {...props}
      />
    );
  const prepared = PREPARED_CULTURES.find((item) => item.name === culture)!;
  return (
    <UnavailableCultureCard
      name={prepared.name}
      description={prepared.description}
      sourceBook={prepared.sourceBook}
      illustration={
        <SelectionIllustration
          src={prepared.image}
          alt={prepared.name}
          fit="cover"
        />
      }
    />
  );
}

export function CallingPreview({
  calling,
  ...props
}: Omit<ComponentProps<typeof CallingCard>, "calling"> & {
  calling: string | Calling;
}) {
  const available =
    typeof calling === "string"
      ? Callings.find((item) => item.name === calling)
      : calling;
  return available ? (
    <CallingCard
      key={`${available.name}:${JSON.stringify(props.initialFavorites)}`}
      calling={available}
      {...props}
    />
  ) : (
    <PreparedCallingCard
      key={String(calling)}
      calling={PREPARED_CALLINGS.find((item) => item.name === calling)!}
    />
  );
}

export function PatronPreview({
  patron,
  ...props
}: Omit<ComponentProps<typeof PatronCard>, "patron"> & {
  patron: string | Patron;
}) {
  const available =
    typeof patron === "string"
      ? PATRONS.find((item) => item.name === patron)
      : patron;
  return (
    <Box sx={{ width: 320, maxWidth: "100%" }}>
      {available ? (
        <PatronCard key={available.id} patron={available} {...props} />
      ) : (
        <PreparedPatronCard
          key={String(patron)}
          patron={PREPARED_PATRONS.find((item) => item.name === patron)!}
        />
      )}
    </Box>
  );
}
