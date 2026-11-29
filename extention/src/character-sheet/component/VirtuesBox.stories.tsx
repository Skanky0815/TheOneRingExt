import {
  sheetArgs,
  sheetArgTypes,
  type SheetStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import VirtuesBox from "./VirtuesBox";
import { withSheet } from "../../storybook/decorators";
export default {
  title: "Charakterbogen/VirtuesBox",
  parameters: {
    docs: {
      description: {
        component:
          "Zeigt den gespeicherten Anfangsvorteil mit seinen Optionen und Regelhinweisen sowie die Weisheit des Helden. Altbestände ohne Auswahl erhalten keinen Vorteil automatisch.",
      },
    },
  },

  component: VirtuesBox,
  argTypes: sheetArgTypes,
  args: sheetArgs,
  decorators: [withSheet],
} satisfies Meta<SheetStoryArgs<typeof VirtuesBox>>;
export const Default: StoryObj<SheetStoryArgs<typeof VirtuesBox>> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("heading", { name: "vorteile" }),
    ).toBeVisible();
  },
};

export const KulturelleReferenz: StoryObj<SheetStoryArgs<typeof VirtuesBox>> = {
  args: {
    hero: {
      ...sheetArgs.hero,
      sheet: {
        ...sheetArgs.hero.sheet,
        culture: "Hobbits aus dem Auenland",
        wisdom: 1,
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Kulturelle Vorteile nachschlagen" }),
    );
    await expect(
      canvas.getByRole("heading", { name: "Tapfer in der Not" }),
    ).toBeVisible();
    await expect(canvas.getAllByRole("article")).toHaveLength(6);
    await expect(canvas.getAllByText("Ab Weisheit 2")).toHaveLength(6);
    await expect(
      canvas.queryByRole("heading", { name: "Cram" }),
    ).not.toBeInTheDocument();
  },
};
