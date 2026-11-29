import type { Meta, StoryObj } from "@storybook/react-vite";
import { within } from "storybook/test";
import { MonsterTokenInfo } from "./MonsterTokenInfo";

const meta = {
  title: "Spielleitung/Monster/Tests/Token-Info",
  component: MonsterTokenInfo,
  args: { tokenId: "unknown" },
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof MonsterTokenInfo>;
export default meta;

export const FehlendeZuordnung: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByText(
      "Dieser Token ist nicht mehr vorhanden oder gehört zu keinem bekannten Monster.",
    );
  },
};
