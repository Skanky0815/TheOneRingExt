import {
  sheetArgs,
  sheetArgTypes,
  type SheetStoryArgs,
} from "../../storybook/decorators";
import { createControlledDice } from "../../storybook/controlledDice";
import { RollStartError } from "../../libs/rollErrors";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within, userEvent, waitFor } from "storybook/test";
import SkillRow from "./SkillRow";
import { withSheet, attributeCheck } from "../../storybook/decorators";
import useCharacterSheet from "../hook/useCharacterSheet";
import CharacterSheetContext, {
  CharacterSheetProvider,
  type Character,
} from "../context/CharacterSheetContext";
import CurrentStatsBox from "./CurrentStatsBox";
import { character } from "../../storybook/fixtures";
import { requests, resetStore } from "../../storybook/characterStore";
const controlled = createControlledDice();
const meta = {
  title: "Charakterbogen/SkillRow",
  parameters: {
    docs: {
      description: {
        component:
          "Ein Klick auf die Fertigkeit öffnet den Würfeldialog. Erst die Bestätigung startet die Probe. Bevorzugung und passende Gegenstände werden vorbelegt; Hoffnung, Inspiration aus Merkmalen oder Volk des Bogens, ein zugesagter Unterstützer und situative Würfel werden getrennt ausgewählt und aufgeschlüsselt. Der Helfer trägt seine Hoffnungskosten selbst in seinem Bogen ein.",
      },
    },
  },
  component: SkillRow,
  argTypes: sheetArgTypes,
  args: {
    ...sheetArgs,
    skill: { name: "Athletik", value: 2, favorite: true },
    tn: 15,
  },
  decorators: [withSheet],
} satisfies Meta<SheetStoryArgs<typeof SkillRow>>;
export default meta;
type Story = StoryObj<typeof meta>;
const bodyOf = (canvasElement: HTMLElement) =>
  within(canvasElement.ownerDocument.body);

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = bodyOf(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Athletik" }));
    await expect(
      body.queryByLabelText("Würfelanbieter"),
    ).not.toBeInTheDocument();
    await expect(
      body.queryByRole("combobox", { name: "Sichtbarkeit" }),
    ).not.toBeInTheDocument();
    await expect(attributeCheck).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(
        body.getByRole("heading", { name: /Probe: Athletik.*2W12 \+ 3W6/ }),
      ).toBeVisible(),
    );
    await expect(
      body.getByRole("img", { name: "Schwellenwert 15" }),
    ).toBeVisible();
    await userEvent.hover(
      body.getByRole("button", { name: "Information zu Hoffnung" }),
    );
    await expect(await body.findByRole("tooltip")).toHaveTextContent(
      "Verfügbare Hoffnung: 12",
    );
    await userEvent.unhover(
      body.getByRole("button", { name: "Information zu Hoffnung" }),
    );
    await userEvent.click(
      body.getByRole("button", { name: "Öffentlich würfeln" }),
    );
    await expect(attributeCheck).toHaveBeenCalledWith(
      expect.objectContaining({
        label: "Athletik",
        plan: expect.objectContaining({
          successDice: 3,
          mode: "favoured",
          hopeCost: 0,
        }),
      }),
      15,
    );
  },
};
export const BonusesAndCancellation: Story = {
  play: async ({ canvasElement }) => {
    const body = bodyOf(canvasElement);
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    );
    await userEvent.click(body.getByRole("radio", { name: "Normal" }));
    await expect(body.queryByRole("textbox")).not.toBeInTheDocument();
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
    const inspiration = body.getByRole("button", {
      name: "Inspiration verwenden",
    });
    await expect(inspiration).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(inspiration);
    await expect(inspiration).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(
      body.getByRole("checkbox", { name: "Unterstützung zugesagt (+1W6)" }),
    );
    await expect(
      body.getByRole("heading", { name: /Probe: Athletik.*1W12 \+ 6W6/ }),
    ).toBeVisible();

    await userEvent.click(
      body.getByRole("button", { name: "Öffentlich würfeln" }),
    );
    await expect(attributeCheck).toHaveBeenCalledWith(
      expect.objectContaining({
        plan: expect.objectContaining({
          mode: "normal",
          successDice: 6,
          hopeCost: 1,
          supportHopeCost: 1,
        }),
      }),
      15,
    );
  },
};
export const Cancel: Story = {
  play: async ({ canvasElement }) => {
    const body = bodyOf(canvasElement);
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    );
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
    await userEvent.click(body.getByRole("button", { name: "Abbrechen" }));
    await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(attributeCheck).not.toHaveBeenCalled();
  },
};
export const FailureAndRetry: Story = {
  play: async ({ canvasElement }) => {
    const body = bodyOf(canvasElement);
    attributeCheck.mockRejectedValueOnce(
      new Error("Die Zufallsquelle ist nicht verfügbar."),
    );
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    );
    const roll = body.getByRole("button", { name: "Öffentlich würfeln" });
    await userEvent.click(roll);
    const failure = await body.findByText(
      "Die Zufallsquelle ist nicht verfügbar.",
    );
    await waitFor(() => expect(failure).toBeVisible());
    await expect(roll).toBeEnabled();
    await userEvent.click(roll);
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await expect(attributeCheck).toHaveBeenCalledTimes(2);
  },
};
export const PendingRoll: Story = {
  play: async ({ canvasElement }) => {
    const body = bodyOf(canvasElement);
    let complete!: () => void;
    attributeCheck.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          complete = resolve;
        }),
    );
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    );
    const roll = body.getByRole("button", { name: "Öffentlich würfeln" });
    await userEvent.dblClick(roll);
    await expect(roll).toBeDisabled();
    await expect(
      body.getByRole("button", { name: "Privat würfeln" }),
    ).toBeDisabled();
    await expect(
      body.getByRole("button", { name: "Abbrechen" }),
    ).toBeDisabled();
    await expect(attributeCheck).toHaveBeenCalledTimes(1);
    complete();
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  },
};
function WithoutHope() {
  const context = useCharacterSheet();
  return (
    <CharacterSheetContext.Provider
      value={{
        ...context,
        character: {
          ...character,
          sheet: {
            ...character.sheet,
            currentStats: { ...character.sheet.currentStats, hope: 0 },
          },
        },
      }}
    >
      <SkillRow
        skill={{ name: "Athletik", value: 2, favorite: false }}
        tn={15}
      />
    </CharacterSheetContext.Provider>
  );
}
export const NoHope: Story = {
  parameters: { controls: { disable: true } },
  render: () => <WithoutHope />,
  play: async ({ canvasElement }) => {
    const body = bodyOf(canvasElement);
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    );
    await expect(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    ).toBeDisabled();
    await expect(
      body.getByRole("button", { name: "Inspiration verwenden" }),
    ).toBeDisabled();
    await expect(
      body.getByRole("button", { name: "Öffentlich würfeln" }),
    ).toBeEnabled();
  },
};
function PersistedSkill() {
  const context = useCharacterSheet();
  const skill = context.character?.sheet.skills.strength.find(
    (skill) => skill.name === "Athletik",
  );
  return skill ? (
    <>
      <SkillRow skill={skill} tn={15} />
      <CurrentStatsBox />
    </>
  ) : null;
}
const seedOneHope = () => {
  controlled.reset();
  resetStore([
    {
      ...character,
      sheet: {
        ...character.sheet,
        currentStats: { ...character.sheet.currentStats, hope: 1 },
      },
    },
  ]);
};
const requestAfterClick = async () => {
  await waitFor(() => expect(controlled.roll).toHaveBeenCalledTimes(1));
  const [plan, metadata] = controlled.roll.mock.calls[0];
  return { ...metadata, plan };
};
export const HopeSpentOnce: Story = {
  parameters: { controls: { disable: true } },
  beforeEach: seedOneHope,
  render: () => (
    <CharacterSheetProvider rollDice={controlled.roll}>
      <PersistedSkill />
    </CharacterSheetProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = bodyOf(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: "Athletik" }),
    );
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
    await userEvent.click(body.getByRole("button", { name: "Abbrechen" }));
    await expect(requests.filter((r) => r.method === "put")).toHaveLength(0);
    await userEvent.click(canvas.getByRole("button", { name: "Athletik" }));
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
    await userEvent.dblClick(
      body.getByRole("button", { name: "Öffentlich würfeln" }),
    );
    const request = await requestAfterClick();
    await expect(
      (requests.findLast((r) => r.method === "put")?.data as Character).sheet
        .currentStats.hope,
    ).toBe(0);
    controlled.resolve(request.rollId, {
      featDice: Array(request.plan.featDice.count).fill(8),
      successDice: Array(request.plan.successDice).fill(5),
    });
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("spinbutton", { name: "Aktuelle Hoffnung" }),
      ).toHaveValue(0),
    );
    await expect(requests.filter((r) => r.method === "put")).toHaveLength(1);
  },
};
export const StartFailureRefundsHope: Story = {
  parameters: { controls: { disable: true } },
  beforeEach: seedOneHope,
  render: () => (
    <CharacterSheetProvider rollDice={controlled.roll}>
      <PersistedSkill />
    </CharacterSheetProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = bodyOf(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: "Athletik" }),
    );
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
    controlled.roll.mockRejectedValueOnce(
      new RollStartError("Die sichere Zufallsquelle ist nicht verfügbar."),
    );
    await userEvent.click(
      body.getByRole("button", { name: "Öffentlich würfeln" }),
    );
    await waitFor(() =>
      expect(
        body.getByText("Die sichere Zufallsquelle ist nicht verfügbar."),
      ).toBeVisible(),
    );
    await expect(
      (requests.findLast((r) => r.method === "put")?.data as Character).sheet
        .currentStats.hope,
    ).toBe(1);
    await expect(requests.filter((r) => r.method === "put")).toHaveLength(2);
  },
};
export const UncertainFailureKeepsHopeSpent: Story = {
  parameters: { controls: { disable: true } },
  beforeEach: seedOneHope,
  render: () => (
    <CharacterSheetProvider rollDice={controlled.roll}>
      <PersistedSkill />
    </CharacterSheetProvider>
  ),
  play: async ({ canvasElement }) => {
    const body = bodyOf(canvasElement);
    await userEvent.click(
      await within(canvasElement).findByRole("button", { name: "Athletik" }),
    );
    await userEvent.click(
      body.getByRole("checkbox", { name: "1 Punkt Hoffnung einsetzen" }),
    );
    await userEvent.click(
      body.getByRole("button", { name: "Öffentlich würfeln" }),
    );
    const request = await requestAfterClick();
    controlled.reject(request.rollId, new Error("Ungültiges Würfelergebnis"));
    const warning = await body.findByText(
      /Der Hoffnungspunkt bleibt verbraucht/,
    );
    await waitFor(() => expect(warning).toBeVisible());
    await expect(
      (requests.findLast((r) => r.method === "put")?.data as Character).sheet
        .currentStats.hope,
    ).toBe(0);
    await expect(requests.filter((r) => r.method === "put")).toHaveLength(1);
  },
};

function WithoutMatchingItem() {
  const context = useCharacterSheet();
  return (
    <CharacterSheetContext.Provider
      value={{
        ...context,
        character: {
          ...character,
          sheet: { ...character.sheet, items: [] },
        },
      }}
    >
      <SkillRow
        skill={{ name: "Athletik", value: 2, favorite: true }}
        tn={15}
      />
    </CharacterSheetContext.Provider>
  );
}
export const NoMatchingItem: Story = {
  parameters: { controls: { disable: true } },
  render: () => <WithoutMatchingItem />,
  play: async ({ canvasElement }) => {
    const body = bodyOf(canvasElement);
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Athletik" }),
    );
    const item = body.getByRole("checkbox", {
      name: "Passenden Gegenstand verwenden (+1W6, außerhalb des Kampfes)",
    });
    await expect(item).toBeDisabled();
    await expect(item).not.toBeChecked();
    await waitFor(() =>
      expect(
        body.getByRole("heading", { name: /Probe: Athletik.*2W12 \+ 2W6/ }),
      ).toBeVisible(),
    );
    await userEvent.click(
      body.getByRole("button", { name: "Öffentlich würfeln" }),
    );
    await expect(attributeCheck).toHaveBeenCalledWith(
      expect.objectContaining({
        plan: expect.objectContaining({ successDice: 2 }),
      }),
      15,
    );
  },
};
