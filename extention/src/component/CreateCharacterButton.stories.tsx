import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import CreateCharacterButton from "./CreateCharacterButton";
import obr from "../storybook/obr";
export default {
  title: "Komponenten/CreateCharacterButton",
  parameters: {
    docs: {
      description: {
        component:
          "Startet die Charaktererstellung in einem Owlbear-Popover. Nach einer Erstellungsnachricht wird die Heldenliste neu geladen. In Storybook wird der Aufruf protokolliert; es öffnet sich kein echtes Popover.",
      },
    },
  },

  component: CreateCharacterButton,
} satisfies Meta<typeof CreateCharacterButton>;
export const Open: StoryObj<typeof CreateCharacterButton> = {
  parameters: {
    docs: {
      description: {
        story:
          "Prüft, dass der Klick die vorgesehenen Abmessungen und die Erstellungsseite an den Popover-Mock übergibt.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", {
        name: "Neuen Charakter erstellen",
      }),
    );
    await expect(obr.popover.open).toHaveBeenCalledWith({
      id: "character-create",
      url: "/charater-create.html",
      width: 1024,
      height: 768,
    });
  },
};
