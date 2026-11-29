import obr from "../../storybook/obr";
import { startDiceBackground } from "../../character-sheet/roll/diceBackground";
import { LOCAL_DICE_CHANNEL } from "../../character-sheet/roll/boardPresentation";
import { CulturePreview, cultureOptions } from "../../storybook/CardPreviews";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Cultures, type Culture } from "../../assets/Cultuers";
import { culture } from "../../storybook/fixtures";
import { selectCulture } from "../../storybook/interactions";
const meta = {
  title: "Charaktererstellung/Komponenten/Kulturkarte",
  id: "charaktererstellung-culturecard",
  parameters: {
    docs: {
      description: {
        component:
          "Kulturkarte mit Akkordeons für Attribute, abgeleitete Werte, Fertigkeiten, Kampffähigkeiten und Merkmale. Die Karte lässt sich erst übernehmen, wenn ihre Auswahlbedingungen erfüllt sind. Die Story verwendet die hinterlegten Waldläufer-Daten; der Würfelknopf wählt die Attributreihe mit einem eigenen W6.",
      },
    },
  },
  argTypes: {
    culture: {
      description: "Kultur auswählen und die zugehörige Karte anzeigen.",
      control: "select",
      options: cultureOptions,
    },
    selected: {
      control: false,
      table: { disable: true },
      description: "Markiert die bereits übernommene Kultur.",
    },
    onSelect: {
      description:
        "Übergibt Kultur, Attributreihen-Index, Merkmale und Kampffähigkeiten.",
    },
  },

  component: CulturePreview,
  args: { culture: culture.name, selected: false, onSelect: fn() },
} satisfies Meta<typeof CulturePreview>;
export default meta;

export const Default: StoryObj<typeof meta> = {
  name: "Interaktiv",
  parameters: {
    docs: {
      description: {
        story:
          "Vervollständigt die Kulturkarte mit Attributreihe, Kampffähigkeiten und Merkmalen und prüft die übergebenen Auswahlen.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const sections = [
      /Attribute/,
      /Kampffähigkeiten/,
      /Einzigartige Merkmale/,
    ].map((name) => canvas.getByRole("button", { name }));
    for (const section of sections)
      await expect(section).toHaveStyle({ color: "rgb(136, 0, 0)" });
    await selectCulture(canvasElement);
    for (const section of sections)
      await expect(section).toHaveStyle({ color: "rgb(47, 82, 51)" });
    await expect(args.onSelect).toHaveBeenCalledWith(
      culture,
      0,
      culture.distinctiveFeatures.features
        .slice(0, culture.distinctiveFeatures.limit)
        .map((f) => f.name),
      expect.arrayContaining(
        culture.combatProficiencies.map((c) =>
          expect.objectContaining({ value: c.value }),
        ),
      ),
      "strength",
    );
  },
};

export const IncompleteCulture: StoryObj<typeof meta> = {
  name: "Unvollständige Kultur",
  args: { culture: Cultures.find((item) => item.name === "Bardinger")! },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Noch nicht verfügbar")).toBeVisible();
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Fertigkeiten (Kraft)",
    );
    await expect(canvas.queryByRole("tab")).not.toBeInTheDocument();
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
    await expect(args.onSelect).not.toHaveBeenCalled();
  },
};

export const MissingSections: StoryObj<typeof meta> = {
  name: "Fehlende Erstellungsdaten",
  args: {
    culture: {
      name: "Unvollständige Testkultur",
      description: "Kultur ohne hinterlegte Erstellungsdaten.",
    } as Culture,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Noch nicht verfügbar")).toBeVisible();
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Abgeleitete Werte",
    );
    await expect(canvas.queryByRole("tab")).not.toBeInTheDocument();
  },
};

export const NativeAttributeRoll: StoryObj<typeof meta> = {
  name: "Attribute auswürfeln",
  beforeEach: () => startDiceBackground(async () => {}),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Attributreihe auswürfeln" }),
    );
    const selected = canvas
      .getAllByRole("checkbox")
      .filter((input) => (input as HTMLInputElement).checked);
    await expect(selected).toHaveLength(1);
    const result = canvas.getByRole("status").textContent!;
    const value = Number(result.match(/W6: ([1-6])/)?.[1]);
    await expect(value).toBeGreaterThanOrEqual(1);
    await expect(value).toBeLessThanOrEqual(6);
    await expect(canvas.getAllByRole("checkbox")[value - 1]).toBeChecked();
    if (culture.attributeBonus) {
      const attributes = canvas.getByRole("button", { name: /Attribute/ });
      await expect(attributes).toHaveStyle({ color: "rgb(136, 0, 0)" });
      await userEvent.click(canvas.getByRole("radio", { name: "Kraft" }));
      await expect(attributes).toHaveStyle({ color: "rgb(47, 82, 51)" });
    }
    await expect(canvas.queryByRole("figure")).not.toBeInTheDocument();
    await expect(canvasElement.querySelector("canvas")).not.toBeInTheDocument();
    await waitFor(() =>
      expect(obr.broadcast.sendMessage).toHaveBeenCalledWith(
        LOCAL_DICE_CHANNEL,
        expect.objectContaining({
          kind: "attribute",
          visibility: "self",
          dice: { featDice: [], successDice: [value] },
        }),
        { destination: "LOCAL" },
      ),
    );
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
  },
};

export const AttributeRollDisplayFailure: StoryObj<typeof meta> = {
  name: "Fehler bei der Würfelanzeige",
  beforeEach: () =>
    startDiceBackground(async () => {
      throw new Error("Anzeige nicht verfügbar");
    }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Attributreihe auswürfeln" }),
    );
    const value = Number(
      canvas.getByRole("status").textContent!.match(/W6: ([1-6])/)?.[1],
    );
    await waitFor(() =>
      expect(canvas.getByRole("alert")).toHaveTextContent("bleiben gültig"),
    );
    await expect(canvas.getAllByRole("checkbox")[value - 1]).toBeChecked();
    await expect(canvas.getByRole("status")).toHaveTextContent(`W6: ${value}`);
  },
};
