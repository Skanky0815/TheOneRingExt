import { CallingPreview, callingOptions } from "../../storybook/CardPreviews";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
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
      description: "Berufung auswählen und die zugehörige Karte anzeigen.",
      control: "select",
      options: callingOptions,
    },
    selected: { description: "Markiert die bereits übernommene Berufung." },
    onSelect: {
      description:
        "Übergibt die Berufung und die ausgewählten bevorzugten Fertigkeiten.",
    },
  },

  component: CallingPreview,
  args: { calling: calling.name, selected: false, onSelect: fn() },
} satisfies Meta<typeof CallingPreview>;
export default meta;
export const Vorschau: StoryObj<typeof meta> = {};
export const WeitereBerufung: StoryObj<typeof meta> = {
  args: { calling: "Bote" },
  play: async ({ canvasElement }) => {
    expect(
      within(canvasElement).getByRole("heading", { name: "Bote" }),
    ).toBeVisible();
  },
};
export const Beschreibungsvorschau: StoryObj<typeof meta> = {
  args: { calling: "Gelehrter" },
  play: async ({ canvasElement }) => {
    expect(
      within(canvasElement).getByRole("heading", { name: "Gelehrter" }),
    ).toBeVisible();
  },
};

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
