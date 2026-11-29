import type { Meta, StoryObj } from "@storybook/react-vite";
import { findMonster, MONSTERS } from "./catalog";
import { SelectionIllustration } from "../character-creation/components/SelectionIllustration";

function MonsterIllustration({
  image,
  monsterId,
}: {
  image: "Token" | "Ambientebild";
  monsterId: string;
}) {
  const monster = findMonster(monsterId)!;
  return (
    <SelectionIllustration
      src={image === "Token" ? monster.token : monster.ambience}
      alt={`${monster.name}: ${image}`}
      aspectRatio={image === "Token" ? "1" : "3 / 2"}
      fit="contain"
      loading="eager"
    />
  );
}
const meta = {
  title: "Spielleitung/Monster/Illustrationen",
  component: MonsterIllustration,
  args: { image: "Ambientebild", monsterId: "orc-soldier" },
  argTypes: {
    monsterId: {
      control: {
        type: "select",
        labels: Object.fromEntries(MONSTERS.map(({ id, name }) => [id, name])),
      },
      options: MONSTERS.map(({ id }) => id),
    },
    image: { control: "select", options: ["Token", "Ambientebild"] },
  },
} satisfies Meta<typeof MonsterIllustration>;
export default meta;
export const Illustration: StoryObj<typeof meta> = {};
