import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { CallingCard } from "./CallingCard";
import { calling } from "../../storybook/fixtures";
import { selectCalling } from "../../storybook/interactions";
const meta = {
  title: "Charaktererstellung/CallingCard",
  parameters: {
    docs: {
      description: {
        component:
          "Berufungskarte mit bevorzugten Fertigkeiten, zusätzlichem Merkmal und Schattenpfad. Vor dem Übernehmen müssen die vorgesehenen bevorzugten Fertigkeiten ausgewählt werden. Die Auswahl wird anschließend gemeinsam mit der Berufung weitergegeben.",
      },
    },
  },
  argTypes: {
    calling: {
      description: "Hinterlegte Berufung mit ihren Auswahlmöglichkeiten.",
    },
    selected: { description: "Markiert die bereits übernommene Berufung." },
    onSelect: {
      description:
        "Übergibt die Berufung und die ausgewählten bevorzugten Fertigkeiten.",
    },
  },

  component: CallingCard,
  args: { calling, selected: false, onSelect: fn() },
} satisfies Meta<typeof CallingCard>;
export default meta;
export const Selection: StoryObj<typeof meta> = {
  parameters: {
    docs: {
      description: {
        story:
          "Wählt die erforderlichen bevorzugten Fertigkeiten und übernimmt anschließend die Berufung. Der Test prüft die übergebenen Daten.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    await selectCalling(canvasElement);
    await expect(args.onSelect).toHaveBeenCalledWith(
      calling,
      calling.favoriteSkills.skills.slice(0, calling.favoriteSkills.limit),
    );
  },
};
