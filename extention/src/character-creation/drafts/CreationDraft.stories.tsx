import useCreate from "../hook/useCreate";
import { useDraftState } from "./context";
import { ALL_WEAPONS } from "../../assets/WarGear";
import { ALL_REWARDS } from "../../assets/Rewards";
import { CombatCapabilities } from "../../assets/CombatCapabilities";
import type { Character } from "../../character-sheet/context/CharacterSheetContext";
import { useState } from "react";
import { Button } from "@mui/material";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import OwlbearContext from "../../context/OwlbearContext";
import { CreationDraftProvider } from "./CreationDraftProvider";
import { CreateContextProvider } from "../context/CreateContext";
import CharacterCreation from "../CharacterCreation";
import {
  spendStartingExperience,
  selectCulture,
  selectCalling,
} from "../../storybook/interactions";
import { culture, calling } from "../../storybook/fixtures";
import { draftKey, parseDraft } from "./storage";

const scope = { playerId: "draft-story", roomId: "draft-room" };
const key = draftKey("owlbear", scope.playerId, scope.roomId);
const saved: Character[] = [];
function Prepare({ oldBudget = false }: { oldBudget?: boolean }) {
  const context = useCreate();
  const [, setStep] = useDraftState("activeStep", 0);
  return (
    <Button
      onClick={() => {
        context.addCulture(
          culture,
          0,
          culture.distinctiveFeatures.features
            .slice(0, culture.distinctiveFeatures.limit)
            .map((x) => x.name),
          [
            { name: CombatCapabilities.SWORDS, value: 2 },
            { name: CombatCapabilities.BOWS, value: 1 },
          ],
          "strength",
          "Jagen",
        );
        context.addCalling(
          calling,
          calling.favoriteSkills.skills.slice(0, calling.favoriteSkills.limit),
        );
        Object.values(culture.skills)
          .flat()
          .filter((skill) => skill.value === 0)
          .slice(0, 3)
          .forEach((skill, index) =>
            context.setSkillValue(
              skill,
              oldBudget ? (index === 0 ? 4 : 0) : 3 - index,
            ),
          );
        const sword = ALL_WEAPONS.find((x) => x.name === "Schwert")!;
        context.addWeapon(sword);
        context.addReward(
          ALL_REWARDS.find((x) => x.type === "harmful")!,
          sword,
        );
        context.setVirtue({ id: "sure-shot" });
        context.setPatron("bilbo", 4);
        setStep(oldBudget ? 2 : 6);
      }}
    >
      Testheld vorbereiten
    </Button>
  );
}
function DraftFlow({
  prepare = false,
  failFirst = false,
  oldBudget = false,
}: {
  prepare?: boolean;
  failFirst?: boolean;
  oldBudget?: boolean;
}) {
  const [persist] = useState(() => {
    let fail = failFirst;
    return async (character: Character) => {
      if (fail) {
        fail = false;
        throw new Error("Testspeicher nicht verfügbar");
      }
      saved.push(character);
      return character;
    };
  });
  const [generation, setGeneration] = useState(0);
  return (
    <OwlbearContext.Provider value={scope}>
      <Button onClick={() => setGeneration((x) => x + 1)}>
        Erstellung neu laden
      </Button>
      <CreationDraftProvider key={generation}>
        <CreateContextProvider persist={persist}>
          {prepare && <Prepare oldBudget={oldBudget} />}
          <CharacterCreation />
        </CreateContextProvider>
      </CreationDraftProvider>
    </OwlbearContext.Provider>
  );
}
const meta = {
  title: "Charaktererstellung/Tests/Entwurfsicherung",
  component: DraftFlow,
  parameters: { controls: { disable: true }, layout: "fullscreen" },
  beforeEach: () => {
    localStorage.removeItem(key);
    saved.length = 0;
    return () => {
      localStorage.removeItem(key);
    };
  },
} satisfies Meta<typeof DraftFlow>;
export default meta;
type Story = StoryObj<typeof meta>;
export const ResumeExperience: Story = {
  name: "Erfahrung nach Neuladen fortsetzen",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = async () => {
      await waitFor(() =>
        expect(canvas.getAllByRole("button", { name: "weiter" })).toHaveLength(
          1,
        ),
      );
      await userEvent.click(canvas.getByRole("button", { name: "weiter" }));
    };
    await selectCulture(canvasElement);
    await next();
    await selectCalling(canvasElement);
    await next();
    await canvas.findByRole("heading", { name: "Bisherige Erfahrung" });
    const zeroSkill = Object.values(culture.skills)
      .flat()
      .find((s) => s.value === 0)!;
    await spendStartingExperience(canvasElement);
    await expect(canvas.getByText("0 / 10 Punkte übrig")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Erstellung neu laden" }),
    );
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      await body.findByRole("button", { name: "Fortsetzen" }),
    );
    await canvas.findByRole("heading", { name: "Bisherige Erfahrung" });
    await expect(canvas.getByText("0 / 10 Punkte übrig")).toBeVisible();
    await next();
    await canvas.findByRole("heading", { name: "Anfängliche Ausrüstung" });
    const stored = parseDraft(localStorage.getItem(key)!);
    const character = stored.fields.character as {
      sheet: { skills: Record<string, { name: string; value: number }[]> };
    };
    expect(
      Object.values(character.sheet.skills)
        .flat()
        .find((s) => s.name === zeroSkill.name)?.value,
    ).toBe(3);
    await userEvent.click(
      canvas.getByRole("button", { name: "Erstellung neu laden" }),
    );
    await userEvent.click(
      await body.findByRole("button", { name: "Neu anfangen" }),
    );
    await canvas.findByRole("heading", { name: "Heldenhafte Kulturen" });
    await expect(canvas.getByRole("button", { name: "weiter" })).toBeDisabled();
    expect(localStorage.getItem(key)).toBeNull();
  },
};

export const ResumePortraitAndSave: Story = {
  name: "Porträt fortsetzen und nach Speicherfehler erneut speichern",
  args: { prepare: true, failFirst: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      canvas.getByRole("button", { name: "Testheld vorbereiten" }),
    );
    await userEvent.type(
      await canvas.findByRole("textbox", { name: "Name" }),
      "Alaric",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Männlich auswählen" }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Männlich auswählen" }),
      ).toHaveAttribute("aria-pressed", "true"),
    );
    const before = parseDraft(localStorage.getItem(key)!).fields;
    await userEvent.click(
      canvas.getByRole("button", { name: "Erstellung neu laden" }),
    );
    await userEvent.click(
      await body.findByRole("button", { name: "Fortsetzen" }),
    );
    await expect(
      await canvas.findByRole("textbox", { name: "Name" }),
    ).toHaveValue("Alaric");
    await expect(
      canvas.getByRole("button", { name: "Männlich auswählen" }),
    ).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(
      canvas.getByRole("button", { name: "Charakter speichern" }),
    );
    await expect(
      await canvas.findByText("Testspeicher nicht verfügbar"),
    ).toBeVisible();
    expect(localStorage.getItem(key)).not.toBeNull();
    expect(saved).toHaveLength(0);
    await userEvent.click(
      canvas.getByRole("button", { name: "Charakter speichern" }),
    );
    await waitFor(() => expect(saved).toHaveLength(1));
    await waitFor(() => expect(localStorage.getItem(key)).toBeNull());
    expect(saved[0].portrait).toEqual((before.character as Character).portrait);
    const sword = ALL_WEAPONS.find((x) => x.name === "Schwert")!;
    expect(
      saved[0].sheet.weapons.find((x) => x.name === "Schwert")?.damage,
    ).toBe(sword.damage + 1);
    expect(saved[0].sheet.fellowship).toBe(6);
  },
};
export const ResumeOpenCulture: Story = {
  name: "Offene Kulturwahl fortsetzen",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      canvas.getByRole("button", { name: `${culture.name} auswählen` }),
    );
    let dialog = within(await body.findByRole("dialog"));
    await userEvent.click(dialog.getAllByRole("checkbox")[0]);
    // Closing the popup preserves its unfinished selections in the draft.
    await userEvent.click(dialog.getByRole("button", { name: "Abbrechen" }));
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Erstellung neu laden" }),
    );
    await userEvent.click(
      await body.findByRole("button", { name: "Fortsetzen" }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: `${culture.name} auswählen` }),
    );
    dialog = within(await body.findByRole("dialog"));
    await expect(dialog.getAllByRole("checkbox")[0]).toBeChecked();
  },
};

export const AltesErfahrungsbudget: Story = {
  name: "Alten Entwurf mit elf statt zehn Punkten korrigieren",
  args: { prepare: true, oldBudget: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Testheld vorbereiten" }),
    );
    expect(await canvas.findByText("-1 / 10 Punkte übrig")).toBeVisible();
    await waitFor(() =>
      expect(canvas.getAllByRole("button", { name: "weiter" })).toHaveLength(1),
    );
    expect(canvas.getByRole("button", { name: "weiter" })).toBeDisabled();
    expect(localStorage.getItem(key)).toContain('"value":4');
    await userEvent.click(
      canvas.getByRole("button", { name: "Erstellung neu laden" }),
    );
    await userEvent.click(
      await within(canvasElement.ownerDocument.body).findByRole("button", {
        name: "Fortsetzen",
      }),
    );
    expect(await canvas.findByText("-1 / 10 Punkte übrig")).toBeVisible();
    await waitFor(() =>
      expect(canvas.getAllByRole("button", { name: "weiter" })).toHaveLength(1),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Erfahrungsverteilung zurücksetzen" }),
    );
    expect(canvas.getByText("10 / 10 Punkte übrig")).toBeVisible();
    await spendStartingExperience(canvasElement);
    expect(canvas.getByText("0 / 10 Punkte übrig")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "weiter" }));
    expect(
      await canvas.findByRole("heading", { name: "Anfängliche Ausrüstung" }),
    ).toBeVisible();
  },
};
