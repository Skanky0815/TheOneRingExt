import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within, waitFor, userEvent, spyOn } from "storybook/test";
import { PhysicsDiceStage } from "./PhysicsDiceStage";
import type { PresentedRoll } from "./rollProtocol";

const roll: PresentedRoll = {
  version: 1,
  rollId: "physics-check",
  roomId: "storybook-room",
  playerId: "hero",
  playerName: "Bilbo",
  label: "Heimlichkeit",
  timestamp: 1,
  visibility: "everyone",
  provider: "native",
  plan: {
    featDice: { count: 2, keep: "best" },
    successDice: 3,
    targetNumber: 14,
    conditions: { weary: true, miserable: false },
  },
  dice: { featDice: ["eye", "gandalf"], successDice: [1, 3, 6] },
};
const meta = {
  title: "Charakterbogen/3D-Würfel auf dem Spielfeld",
  component: PhysicsDiceStage,
  args: { roll, onClose: fn() },
  argTypes: {
    roll: {
      control: "object",
      description:
        "Wurf einschließlich Einzelwürfeln, Sichtbarkeit und Bedingungen.",
    },
    onClose: { control: false },
  },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div
        style={{
          height: "100vh",
          background: "radial-gradient(ellipse at center, #8f9b75, #354c3e)",
        }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PhysicsDiceStage>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Rollbewegung: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await waitFor(
      () => expect(canvas.getByText("Würfel liegen")).toBeVisible(),
      { timeout: 20000 },
    );
    expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
    expect(canvasElement.querySelector("canvas")).toBeInTheDocument();
    expect(canvas.getByText("W12: Auge · verworfen")).toBeVisible();
    expect(canvas.getByText("W12: Gandalf")).toBeVisible();
    expect(canvas.getByText("W6: 1 · zählt 0")).toBeVisible();
    await userEvent.click(canvas.getByRole("checkbox"));
    await waitFor(() =>
      expect(canvas.getByText("Würfel liegen")).toBeVisible(),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Würfelfläche schließen" }),
    );
    expect(args.onClose).toHaveBeenCalled();
  },
};
export const Schmal: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
  play: async ({ canvasElement }) => {
    const stage = within(canvasElement).getByRole("region", {
      name: "3D-Würfel auf dem Spielfeld",
    });
    expect(stage.scrollWidth).toBeLessThanOrEqual(stage.clientWidth);
  },
  decorators: [
    (Story) => (
      <div style={{ width: 360, height: 640 }}>
        <Story />
      </div>
    ),
  ],
};
export const GrosswurfAlsText: Story = {
  args: {
    roll: {
      ...roll,
      plan: { ...roll.plan, successDice: 33 },
      dice: { featDice: ["eye", "gandalf"], successDice: Array(33).fill(6) },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getByRole("alert")).toHaveTextContent("Alle Ergebnisse"),
    );
    expect(canvas.getAllByText("W6: 6 · Erfolgszeichen")).toHaveLength(33);
  },
};

export const OhneWebGL: Story = {
  beforeEach: () => {
    const original = HTMLCanvasElement.prototype.getContext;
    const spy = spyOn(
      HTMLCanvasElement.prototype,
      "getContext",
    ).mockImplementation(function (
      this: HTMLCanvasElement,
      ...args: Parameters<typeof original>
    ) {
      if (String(args[0]).startsWith("webgl")) return null;
      return original.apply(this, args);
    });
    return () => spy.mockRestore();
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getByRole("alert")).toBeVisible(), {
      timeout: 15000,
    });
    expect(canvas.getByRole("status")).toHaveTextContent("Gandalf");
  },
};
export const ReduzierteBewegung: Story = {
  beforeEach: () => {
    const original = window.matchMedia;
    window.matchMedia = (query) => {
      const media = original.call(window, query);
      if (query === "(prefers-reduced-motion: reduce)")
        Object.defineProperty(media, "matches", { value: true });
      return media;
    };
    return () => {
      window.matchMedia = original;
    };
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("checkbox")).not.toBeChecked();
    await waitFor(
      () => expect(canvas.getByText("Würfel liegen")).toBeVisible(),
      { timeout: 15000 },
    );
    expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
  },
};

export const AttributW6: Story = {
  args: {
    roll: {
      version: 1,
      provider: "native",
      kind: "attribute",
      visibility: "self",
      rollId: "attribute-w6",
      roomId: "storybook-room",
      playerId: "hero",
      playerName: "Charaktererstellung",
      label: "Attributreihe",
      timestamp: 1,
      dice: { featDice: [], successDice: [6] },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "W6: 6 · Attributreihe 6",
    );
    await expect(canvas.queryByText(/W12:/)).not.toBeInTheDocument();
    await waitFor(
      () => expect(canvas.getByText("Würfel liegen")).toBeVisible(),
      { timeout: 20000 },
    );
    await expect(canvasElement.querySelector("canvas")).toBeInTheDocument();
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
  },
};

export const MagischerErfolg: Story = {
  args: {
    roll: {
      ...roll,
      plan: {
        ...roll.plan,
        magical: true,
        featDice: { count: 0, keep: "none" },
        successDice: 2,
      },
      dice: { featDice: [], successDice: [6, 6] },
    },
  },
  play: async ({ canvasElement }) => {
    const ui = within(canvasElement);
    await expect(ui.getByRole("status")).toHaveTextContent(
      "Magischer Erfolg: automatisches Gelingen",
    );
    await expect(ui.getByRole("status")).toHaveTextContent(
      "Außergewöhnlicher Erfolg",
    );
    await expect(ui.getAllByRole("listitem")).toHaveLength(2);
    await expect(ui.queryByText(/W12:/)).not.toBeInTheDocument();
  },
};
export const MagischerErfolgOhneWuerfel: Story = {
  args: {
    roll: {
      ...roll,
      plan: {
        ...roll.plan,
        magical: true,
        featDice: { count: 0, keep: "none" },
        successDice: 0,
      },
      dice: { featDice: [], successDice: [] },
    },
  },
  play: async ({ canvasElement }) => {
    const ui = within(canvasElement);
    await expect(ui.getByRole("status")).toHaveTextContent(
      "Magischer Erfolg: automatisches Gelingen",
    );
    await expect(ui.getByText("Keine Würfel nötig")).toBeVisible();
    await expect(ui.queryByRole("alert")).not.toBeInTheDocument();
    await expect(canvasElement.querySelector("canvas")).not.toBeInTheDocument();
  },
};
