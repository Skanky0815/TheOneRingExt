import { CallingPreview, callingOptions } from "../../storybook/CardPreviews";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { calling } from "../../storybook/fixtures";
import { selectCalling } from "../../storybook/interactions";
const meta = {
  title: "Charaktererstellung/Komponenten/Berufungskarte",
  id: "charaktererstellung-callingcard",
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
      description: "Berufung auswählen und die zugehörige Karte anzeigen.",
      control: "select",
      options: callingOptions,
    },
    selected: {
      control: false,
      table: { disable: true },
      description: "Markiert die bereits übernommene Berufung.",
    },
    onSelect: {
      description:
        "Übergibt die Berufung und die ausgewählten bevorzugten Fertigkeiten.",
    },
  },

  component: CallingPreview,
  args: { calling: calling.name, selected: false, onSelect: fn() },
} satisfies Meta<typeof CallingPreview>;
export default meta;

export const Default: StoryObj<typeof meta> = {
  name: "Interaktiv",
  parameters: {
    docs: {
      description: {
        story:
          "Wählt die erforderlichen bevorzugten Fertigkeiten und übernimmt anschließend die Berufung. Der Test prüft die übergebenen Daten.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const favorites = within(canvasElement).getByRole("button", {
      name: /Bevorzugte Fähigkeiten/,
    });
    await expect(favorites).toHaveStyle({ color: "rgb(136, 0, 0)" });
    await selectCalling(canvasElement);
    await expect(favorites).toHaveStyle({ color: "rgb(47, 82, 51)" });
    await expect(args.onSelect).toHaveBeenCalledWith(
      calling,
      calling.favoriteSkills.skills.slice(0, calling.favoriteSkills.limit),
    );
  },
};
