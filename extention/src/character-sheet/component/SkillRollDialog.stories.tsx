import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import SkillRollDialog from "./SkillRollDialog";
import { character } from "../../storybook/fixtures";

const meta = {
  title: "Charakterbogen/Probe-Popup",
  component: SkillRollDialog,
  args: {
    character,
    skill: { name: "Athletik", value: 2, favorite: true },
    targetNumber: 15,
    onClose: fn(),
    onRoll: fn(async () => {}),
  },
} satisfies Meta<typeof SkillRollDialog>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Vorschau: Story = {};
export const SichtbarkeitDirektWaehlen: Story = {
  play: async ({ canvasElement, args }) => {
    const body = within(canvasElement.ownerDocument.body);
    const dialog = within(await body.findByRole("dialog"));
    expect(dialog.queryByRole("combobox")).not.toBeInTheDocument();
    const privateButton = dialog.getByRole("button", {
      name: "Privat würfeln",
    });
    await userEvent.hover(privateButton);
    expect(await body.findByRole("tooltip")).toHaveTextContent(
      "Nur du siehst den Wurf und das Ergebnis.",
    );
    await userEvent.unhover(privateButton);
    await userEvent.click(privateButton);
    expect(args.onRoll).toHaveBeenCalledWith(
      expect.objectContaining({ successDice: 3 }),
      "self",
    );
    const publicButton = dialog.getByRole("button", {
      name: "Öffentlich würfeln",
    });
    await userEvent.hover(publicButton);
    expect(await body.findByRole("tooltip")).toHaveTextContent(
      "Alle im Raum sehen den Wurf und das Ergebnis.",
    );
    await userEvent.unhover(publicButton);
    await userEvent.click(publicButton);
    expect(args.onRoll).toHaveBeenLastCalledWith(
      expect.objectContaining({ successDice: 3 }),
      "everyone",
    );
    expect(args.onRoll).toHaveBeenCalledTimes(2);
  },
};
export const Schmal: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
};
