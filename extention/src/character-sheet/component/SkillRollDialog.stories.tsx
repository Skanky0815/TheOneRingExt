import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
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

export const SchattenErreichtMaximaleHoffnung: Story = {
  args: {
    character: {
      ...character,
      sheet: {
        ...character.sheet,
        hope: 10,
        currentStats: { ...character.sheet.currentStats, hope: 5, shadow: 10 },
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const dialog = within(
      await within(canvasElement.ownerDocument.body).findByRole("dialog"),
    );
    await expect(dialog.getByRole("alert")).toHaveTextContent(
      "Schatten erreicht die maximale Hoffnung",
    );
    await waitFor(() => expect(dialog.getByText("1W12 + 3W6")).toBeVisible());
    await userEvent.click(dialog.getByRole("radio", { name: "Normal" }));
    await expect(dialog.getByText("2W12 + 3W6")).toBeVisible();
    await userEvent.click(
      dialog.getByRole("button", { name: "Privat würfeln" }),
    );
    await expect(args.onRoll).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "illFavoured",
        featDice: { count: 2, keep: "worst" },
        conditions: expect.objectContaining({ miserable: true }),
      }),
      "self",
    );
  },
};

export const Elbengeschick: Story = {
  args: {
    character: {
      ...character,
      sheet: {
        ...character.sheet,
        culture: "Elben aus Lindon",
        currentStats: { ...character.sheet.currentStats, hope: 3, shadow: 0 },
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const ui = within(
      await within(canvasElement.ownerDocument.body).findByRole("dialog"),
    );
    await userEvent.click(
      ui.getByRole("checkbox", { name: /Magischen Erfolg verwenden/ }),
    );
    await expect(ui.getByRole("radio", { name: "Bevorzugt" })).toBeDisabled();
    await waitFor(() =>
      expect(ui.getByText("Magischer Erfolg · 3W6 · 1 Hoffnung")).toBeVisible(),
    );
    await userEvent.click(
      ui.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
    await userEvent.click(
      ui.getByRole("button", { name: "Inspiration verwenden" }),
    );
    await expect(
      ui.getByText("Magischer Erfolg · 5W6 · 2 Hoffnung"),
    ).toBeVisible();
    await userEvent.click(ui.getByRole("button", { name: "Privat würfeln" }));
    await expect(args.onRoll).toHaveBeenCalledWith(
      expect.objectContaining({
        magical: true,
        hopeCost: 2,
        successDice: 5,
        featDice: { count: 0, keep: "none" },
      }),
      "self",
    );
  },
};
export const ElbengeschickGesperrt: Story = {
  args: {
    character: {
      ...character,
      sheet: {
        ...character.sheet,
        culture: "Elben aus Lindon",
        currentStats: { ...character.sheet.currentStats, hope: 2, shadow: 2 },
      },
    },
  },
  play: async ({ canvasElement }) => {
    const ui = within(
      await within(canvasElement.ownerDocument.body).findByRole("dialog"),
    );
    await expect(
      ui.getByRole("checkbox", { name: /Magischen Erfolg verwenden/ }),
    ).toBeDisabled();
    await waitFor(() =>
      expect(
        ui.getByText("Elbengeschick ist bei Verzweifelt nicht verfügbar."),
      ).toBeVisible(),
    );
    await expect(
      ui.getByRole("button", { name: "Öffentlich würfeln" }),
    ).toBeEnabled();
  },
};
