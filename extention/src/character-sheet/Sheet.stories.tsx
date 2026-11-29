import { ensureHeroToken } from "../portraits/heroToken";
import {
  sheetArgs,
  sheetArgTypes,
  type SheetStoryArgs,
} from "../storybook/decorators";
import { createControlledDice } from "../storybook/controlledDice";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, spyOn, userEvent, waitFor, within } from "storybook/test";
import CharacterSheetContext, {
  CharacterSheetProvider,
} from "./context/CharacterSheetContext";
import { useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import { Alert, Typography } from "@mui/material";
import { libraryPortrait } from "../storybook/portraitFixture";
import { resetStore } from "../storybook/characterStore";
import { character } from "../storybook/fixtures";
import obr, {
  sceneItems,
  replaceSceneItems,
  changeSceneReady,
} from "../storybook/obr";
import Sheet from "./Sheet";
import { withSheet } from "../storybook/decorators";
import {
  setMetadataValue,
  attributeCheck,
  attackCheck,
} from "../storybook/decorators";
import { findSheetDetail } from "./helper/sheetDetails";
const controlled = createControlledDice();

function PortraitSheet() {
  const context = useContext(CharacterSheetContext)!;
  const hero = context.character;
  const portrait = useQuery({
    queryKey: [
      "storybook-portrait",
      hero?.sheet.culture,
      hero?.sheet.calling,
      "männlich",
    ],
    queryFn: () => libraryPortrait(hero!.sheet.culture, hero!.sheet.calling),
    enabled: !!hero && !hero.portrait && !context.isLoading,
  });
  if (!hero || context.isLoading || hero.portrait) return <Sheet />;
  if (portrait.isPending)
    return (
      <Typography role="status">Beispielporträt wird geladen …</Typography>
    );
  if (portrait.isError)
    return <Alert severity="error">{portrait.error.message}</Alert>;
  return (
    <CharacterSheetContext.Provider
      value={{ ...context, character: { ...hero, portrait: portrait.data } }}
    >
      <Sheet />
    </CharacterSheetContext.Provider>
  );
}
const meta = {
  title: "Abläufe/Charakterbogen",
  parameters: {
    docs: {
      description: {
        component:
          "Der vollständige Charakterbogen mit Attributen, Fertigkeiten, Ausrüstung und weiteren Bereichen. Die Stories zeigen einen Beispielhelden, den Ladezustand und die Ansicht ohne aktiven Charakter. Die Anzeige-Stories verwenden einen Storybook-Kontext, der Grenzwerttest den echten Charakterbogen-Kontext mit simulierten Speicher- und Würfelantworten. Änderungen werden nicht auf einem Server gespeichert.",
      },
    },
  },

  component: Sheet,
  argTypes: sheetArgTypes,
  args: sheetArgs,
  decorators: [withSheet],
} satisfies Meta<SheetStoryArgs<typeof Sheet>>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Populated: Story = {
  render: () => <PortraitSheet />,
  parameters: {
    docs: {
      description: {
        story:
          "Vollständiger Bogen des Beispielhelden Alaric mit einem zur Kultur und Berufung passenden Porträt aus der Sammlung.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByRole("img", {
      name: "Porträt von Alaric",
    });
    await expect(
      within(canvasElement).getByRole("heading", { name: "Alaric" }),
    ).toBeVisible();
    const page = canvasElement.ownerDocument.documentElement;
    expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  },
};
export const CultureAndPatronDetails: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const mutationsBefore = [setMetadataValue, attributeCheck, attackCheck].map(
      (mock) => mock.mock.calls.length,
    );
    for (const [kind, label, value] of [
      ["culture", "Heldenhafte Kultur", character.sheet.culture],
      ["patron", "Gönner", character.sheet.patreon],
      ["calling", "Berufung", character.sheet.calling],
      ["shadowPath", "Schattenpfad", character.sheet.shadowPath],
    ] as const) {
      const trigger = canvas.getByRole("button", {
        name: `${label}: ${value} – Details anzeigen`,
      });
      await userEvent.click(trigger);
      const dialog = await body.findByRole("dialog");
      await waitFor(() => expect(dialog).toBeVisible());
      const detail = findSheetDetail(kind, value)!;
      await expect(dialog).toHaveAccessibleName(detail.name);
      await expect(
        within(dialog).getByText(detail.description.replace(/\s+/g, " ")),
      ).toBeVisible();
      await userEvent.click(
        within(dialog).getByRole("button", { name: "Schließen" }),
      );
      await waitFor(() =>
        expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
      );
      await expect(trigger).toHaveFocus();
    }
    await expect(
      [setMetadataValue, attributeCheck, attackCheck].map(
        (mock) => mock.mock.calls.length,
      ),
    ).toEqual(mutationsBefore);
  },
};
export const Loading: Story = {
  args: { loading: true },
  parameters: {
    docs: {
      description: {
        story: "Ladeansicht, solange noch keine Charakterdaten verfügbar sind.",
      },
    },
  },

  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("status")).toBeVisible();
  },
};
export const Empty: Story = {
  args: { empty: true },
  parameters: {
    docs: {
      description: {
        story: "Ansicht ohne aktiven Charakter mit Schaltfläche zum Erstellen.",
      },
    },
  },

  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("heading", {
        name: "Kein Character gefunden",
      }),
    ).toBeVisible();
  },
};

export const NumericRollBoundaries: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Prüft reguläre numerische Proben mit dem echten Charakterbogen-Kontext und kontrollierten eigenen Würfeln: Für Kraft, Mut und Verstand scheitert SW − 1; SW und SW + 1 gelingen. Die Antworten enthalten vollständige Einzelwürfel ohne Sonderseiten.",
      },
    },
  },
  beforeEach: () => {
    controlled.reset();
    resetStore([
      {
        ...character,
        sheet: {
          ...character.sheet,
          strength: 6,
          heart: 5,
          wits: 4,
          items: [],
          skills: Object.fromEntries(
            Object.entries(character.sheet.skills).map(([key, skills]) => [
              key,
              skills.map((skill) => ({ ...skill, value: 2, favorite: false })),
            ]),
          ) as typeof character.sheet.skills,
        },
      },
    ]);
  },
  render: () => (
    <CharacterSheetProvider rollDice={controlled.roll}>
      <Sheet />
    </CharacterSheetProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("heading", { name: "Alaric" });
    for (const { title, skill, targetNumber } of [
      { title: "kraft", skill: "Athletik", targetNumber: 14 },
      { title: "mut", skill: "Auftreten", targetNumber: 15 },
      { title: "verstand", skill: "Erkunden", targetNumber: 16 },
    ]) {
      const attribute = within(
        canvas.getByRole("heading", { name: title }).parentElement!,
      );
      await expect(attribute.getAllByRole("spinbutton")[0]).toHaveValue(
        targetNumber,
      );
      for (const offset of [-1, 0, 1]) {
        const button = canvas.getByRole("button", { name: skill });
        await userEvent.click(button);
        const previous = controlled.roll.mock.calls.length;
        await userEvent.click(
          within(canvasElement.ownerDocument.body).getByRole("button", {
            name: "Öffentlich würfeln",
          }),
        );
        await waitFor(() =>
          expect(controlled.roll).toHaveBeenCalledTimes(previous + 1),
        );
        const [plan, metadata] = controlled.roll.mock.calls.at(-1)!;
        await expect(metadata.label).toBe(skill);
        await expect(plan.targetNumber).toBe(targetNumber);
        await expect(
          within(canvasElement.ownerDocument.body).getByRole("button", {
            name: "Öffentlich würfeln",
          }),
        ).toBeDisabled();
        controlled.resolve(metadata.rollId, {
          featDice: [targetNumber + offset - 9],
          successDice: [4, 5],
        });
        await waitFor(() =>
          expect(obr.notification.show).toHaveBeenLastCalledWith(
            expect.stringContaining(
              `${skill}: ${offset < 0 ? "Fehlschlag" : "Erfolg"} (${targetNumber + offset} / SW ${targetNumber})`,
            ),
            offset < 0 ? "ERROR" : "SUCCESS",
          ),
        );
        await canvas.findByRole("button", { name: skill });
      }
    }
  },
};

export const ResourceFieldMapping: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Regressionstest für Issue #6: Schätze, Abenteuerpunkte, Fertigkeitspunkte und Gemeinschaftswert verwenden bewusst unterschiedliche Werte (11/22/33/44). Die Anzeige wird je Beschriftung geprüft.",
      },
    },
  },
  beforeEach: () => {
    controlled.reset();
    resetStore([
      {
        ...character,
        sheet: {
          ...character.sheet,
          treasure: 11,
          adventure: 22,
          skill: 33,
          fellowship: 44,
        },
      },
    ]);
  },
  render: () => (
    <CharacterSheetProvider rollDice={controlled.roll}>
      <Sheet />
    </CharacterSheetProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("heading", { name: character.name });
    for (const [label, value] of [
      ["Schätze", 11],
      ["Abenteuerpunkte", 22],
      ["Fertigkeitspunkte", 33],
      ["Gemeinschaftswert", 44],
    ] as const) {
      await expect(
        within(
          canvas.getByText(label, { exact: true }).parentElement!,
        ).getByRole("spinbutton"),
      ).toHaveValue(value);
    }
  },
};

export const PortraitBehindRing: Story = {
  parameters: { controls: { disable: true } },
  beforeEach: async () => {
    const portrait = await libraryPortrait(
      character.sheet.culture,
      character.sheet.calling,
    );
    resetStore([{ ...character, portrait }]);
  },
  render: () => (
    <CharacterSheetProvider>
      <Sheet />
    </CharacterSheetProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const portrait = await canvas.findByRole("img", {
      name: "Porträt von Alaric",
    });
    expect(portrait.parentElement?.parentElement).toContainElement(
      canvas.getByRole("img", { name: "The Ring Logo" }),
    );
    expect(
      canvas.getAllByRole("img", { name: "Porträt von Alaric" }),
    ).toHaveLength(1);
  },
};

export const TokenPlatzierenUndSchliessen: Story = {
  name: "Token platzieren und Bogen schließen",
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const place = canvas.getByRole("button", { name: "Token platzieren" });
    await waitFor(() => expect(place).toBeEnabled());
    await userEvent.click(place);
    await waitFor(() => expect(sceneItems).toHaveLength(1));
    await waitFor(() => expect(place).toBeDisabled());
    expect(obr.scene.items.addItems).toHaveBeenCalledTimes(1);
    replaceSceneItems([]);
    await waitFor(() => expect(place).toBeEnabled());
    await userEvent.click(place);
    await waitFor(() => expect(sceneItems).toHaveLength(1));
    await waitFor(() => expect(place).toBeDisabled());
    await userEvent.click(
      canvas.getByRole("button", { name: "Charakterbogen schließen" }),
    );
    expect(obr.action.close).toHaveBeenCalledOnce();
  },
};

export const TokenOhneSzene: Story = {
  name: "Token bei Szenenwechsel",
  parameters: { controls: { disable: true } },
  beforeEach: () => {
    changeSceneReady(false);
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const place = canvas.getByRole("button", { name: "Token platzieren" });
    expect(place).toBeDisabled();
    changeSceneReady(true);
    await waitFor(() => expect(place).toBeEnabled());
    changeSceneReady(false);
    await waitFor(() => expect(place).toBeDisabled());
    expect(obr.scene.items.addItems).not.toHaveBeenCalled();
  },
};

export const TokenFehlerUndWiederholen: Story = {
  name: "Token-Platzierungsfehler",
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    obr.player.hasPermission.mockResolvedValue(false);
    const place = canvas.getByRole("button", { name: "Token platzieren" });
    await waitFor(() => expect(place).toBeEnabled());
    await userEvent.click(place);
    expect(await canvas.findByRole("alert")).toHaveTextContent("Rechte");
    expect(sceneItems).toHaveLength(0);
    obr.player.hasPermission.mockResolvedValue(true);
    await waitFor(() => expect(place).toBeEnabled());
    await userEvent.click(place);
    await waitFor(() => expect(sceneItems).toHaveLength(1));
    expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
  },
};

export const SchliessenMitUngespeichertenWerten: Story = {
  name: "Ungespeicherte Werte beim Schließen bewahren",
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const confirmation = spyOn(window, "confirm").mockReturnValue(false);
    try {
      const hope = canvas.getByRole("spinbutton", {
        name: "Aktuelle Hoffnung",
      });
      await userEvent.clear(hope);
      await userEvent.type(hope, "11");
      await userEvent.click(
        canvas.getByRole("button", { name: "Charakterbogen schließen" }),
      );
      expect(confirmation).toHaveBeenCalledOnce();
      expect(obr.action.close).not.toHaveBeenCalled();
      expect(hope).toHaveValue(11);
      confirmation.mockReturnValue(true);
      await userEvent.click(
        canvas.getByRole("button", { name: "Charakterbogen schließen" }),
      );
      expect(obr.action.close).toHaveBeenCalledOnce();
    } finally {
      confirmation.mockRestore();
    }
  },
};

export const TokenBereitsVorhanden: Story = {
  name: "Vorhandenen Token erkennen",
  parameters: { controls: { disable: true } },
  beforeEach: async () => {
    await ensureHeroToken(character);
    obr.scene.items.addItems.mockClear();
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const place = canvas.getByRole("button", { name: "Token platzieren" });
    await userEvent.hover(place.parentElement!);
    await waitFor(async () =>
      expect(await page.findByRole("tooltip")).toHaveTextContent(
        "bereits auf dem Spielfeld",
      ),
    );
    expect(place).toBeDisabled();
    expect(sceneItems).toHaveLength(1);
    expect(obr.scene.items.addItems).not.toHaveBeenCalled();
  },
};
