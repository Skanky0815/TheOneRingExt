import obr from "../../storybook/obr";
import { startDiceBackground } from "../../character-sheet/roll/diceBackground";
import { LOCAL_DICE_CHANNEL } from "../../character-sheet/roll/boardPresentation";
import { CulturePreview, cultureOptions } from "../../storybook/CardPreviews";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { CombatCapabilities } from "../../assets/CombatCapabilities";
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
      "Jagen",
    );
  },
};

export const IncompleteCulture: StoryObj<typeof meta> = {
  name: "Unvollständige Kultur",
  args: {
    culture: {
      ...culture,
      name: "Unvollständige Testkultur",
      skills: { strength: [], heart: [], wits: [] },
    },
  },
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

export const Bardinger: StoryObj<typeof meta> = {
  name: "Bardinger: bevorzugte Fertigkeit wählen",
  args: { culture: "Bardinger" },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const confirm = canvas.getByRole("button", {
      name: /Bardinger übernehmen/,
    });
    await userEvent.click(canvas.getAllByRole("checkbox")[0]);
    await userEvent.click(
      canvas.getByRole("button", { name: /Kampffähigkeiten/ }),
    );
    const combat = within(
      canvas.getByRole("region", { name: /Kampffähigkeiten/ }),
    );
    await userEvent.click(
      within(combat.getAllByRole("row")[0]).getByRole("button", {
        name: "Bögen",
      }),
    );
    await userEvent.click(
      within(combat.getAllByRole("row")[1]).getByRole("button", {
        name: "Schwerter",
      }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: /Einzigartige Merkmale/ }),
    );
    for (const name of ["Eifrig", "Großzügig"]) {
      await userEvent.click(
        canvas.getByText(name, { exact: true }).closest("[role=button]")!,
      );
    }
    expect(confirm).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: /^Fähigkeiten/ }));
    await userEvent.click(canvas.getByRole("radio", { name: "Ermutigen" }));
    expect(canvas.getByRole("radio", { name: "Athletik" })).not.toBeChecked();
    expect(confirm).toBeEnabled();
    await userEvent.click(confirm);
    expect(args.onSelect).toHaveBeenCalledWith(
      Cultures.find((item) => item.name === "Bardinger"),
      0,
      ["Eifrig", "Großzügig"],
      [
        { name: CombatCapabilities.BOWS, value: 2 },
        { name: CombatCapabilities.SWORDS, value: 1 },
      ],
      undefined,
      "Ermutigen",
    );
  },
};
export const BardingerAuswahlErhalten: StoryObj<typeof meta> = {
  name: "Bardinger: gespeicherte Auswahl",
  args: {
    culture: "Bardinger",
    initialChoices: {
      attributeRow: 0,
      features: ["Eifrig", "Großzügig"],
      combatCapabilities: [
        { name: CombatCapabilities.BOWS, value: 2 },
        { name: CombatCapabilities.SWORDS, value: 1 },
      ],
      favoriteSkill: "Athletik",
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(
      canvas.getByRole("button", { name: /Bardinger übernehmen/ }),
    ).toBeEnabled();
    await userEvent.click(canvas.getByRole("button", { name: /^Fähigkeiten/ }));
    expect(canvas.getByRole("radio", { name: "Athletik" })).toBeChecked();
  },
};

export const Hobbits: StoryObj<typeof meta> = {
  name: "Hobbits: bevorzugte Fertigkeit wählen",
  args: {
    culture: "Hobbits aus dem Auenland",
    initialChoices: {
      attributeRow: 0,
      features: ["Ehrenhaft", "Eifrig"],
      combatCapabilities: [
        { name: CombatCapabilities.BOWS, value: 2 },
        { name: CombatCapabilities.SWORDS, value: 1 },
      ],
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const confirm = canvas.getByRole("button", {
      name: "Hobbits aus dem Auenland übernehmen",
    });
    expect(confirm).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: /^Fähigkeiten/ }));
    await userEvent.click(canvas.getByRole("radio", { name: "Auftreten" }));
    expect(confirm).toBeEnabled();
    await userEvent.click(canvas.getByRole("radio", { name: "Heimlichkeit" }));
    expect(canvas.getByRole("radio", { name: "Auftreten" })).not.toBeChecked();
    await userEvent.click(confirm);
    expect(args.onSelect).toHaveBeenCalledWith(
      Cultures.find((item) => item.name === "Hobbits aus dem Auenland"),
      0,
      ["Ehrenhaft", "Eifrig"],
      [
        { name: CombatCapabilities.BOWS, value: 2 },
        { name: CombatCapabilities.SWORDS, value: 1 },
      ],
      undefined,
      "Heimlichkeit",
    );
  },
};

export const Bree: StoryObj<typeof meta> = {
  name: "Bree: bevorzugte Fertigkeit wählen",
  args: {
    culture: "Menschen aus Bree",
    initialChoices: {
      attributeRow: 0,
      features: ["Geduldig", "Gerissen"],
      combatCapabilities: [
        { name: CombatCapabilities.AXES, value: 2 },
        { name: CombatCapabilities.SPEARS, value: 1 },
      ],
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const confirm = canvas.getByRole("button", {
      name: "Menschen aus Bree übernehmen",
    });
    expect(confirm).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: /^Fähigkeiten/ }));
    await userEvent.click(canvas.getByRole("radio", { name: "Rätseln" }));
    expect(confirm).toBeEnabled();
    await userEvent.click(canvas.getByRole("radio", { name: "Verständnis" }));
    expect(canvas.getByRole("radio", { name: "Rätseln" })).not.toBeChecked();
    await userEvent.click(confirm);
    expect(args.onSelect).toHaveBeenCalledWith(
      Cultures.find((item) => item.name === "Menschen aus Bree"),
      0,
      ["Geduldig", "Gerissen"],
      [
        { name: CombatCapabilities.AXES, value: 2 },
        { name: CombatCapabilities.SPEARS, value: 1 },
      ],
      undefined,
      "Verständnis",
    );
  },
};

export const WaldlaeuferFertigkeit: StoryObj<typeof meta> = {
  name: "Waldläufer: bevorzugte Fertigkeit wählen",
  args: {
    culture: "Waldläufer des Nordens",
    initialChoices: {
      attributeRow: 0,
      bonusAttribute: "strength",
      features: ["Ehrenhaft", "Ehrlich"],
      combatCapabilities: [
        { name: CombatCapabilities.SPEARS, value: 2 },
        { name: CombatCapabilities.SWORDS, value: 1 },
      ],
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const confirm = canvas.getByRole("button", {
      name: "Waldläufer des Nordens übernehmen",
    });
    expect(confirm).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: /^Fähigkeiten/ }));
    await userEvent.click(canvas.getByRole("radio", { name: "Jagen" }));
    expect(confirm).toBeEnabled();
    await userEvent.click(canvas.getByRole("radio", { name: "Wissen" }));
    expect(canvas.getByRole("radio", { name: "Jagen" })).not.toBeChecked();
    await userEvent.click(confirm);
    expect(args.onSelect).toHaveBeenCalledWith(
      Cultures.find((item) => item.name === "Waldläufer des Nordens"),
      0,
      ["Ehrenhaft", "Ehrlich"],
      [
        { name: CombatCapabilities.SPEARS, value: 2 },
        { name: CombatCapabilities.SWORDS, value: 1 },
      ],
      "strength",
      "Wissen",
    );
  },
};

export const Zwerge: StoryObj<typeof meta> = {
  name: "Zwerge: bevorzugte Fertigkeit wählen",
  args: {
    culture: "Zwerge aus Durins Volk",
    initialChoices: {
      attributeRow: 0,
      features: ["Ernst", "Gerissen"],
      combatCapabilities: [
        { name: CombatCapabilities.AXES, value: 2 },
        { name: CombatCapabilities.SWORDS, value: 1 },
      ],
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const confirm = canvas.getByRole("button", {
      name: "Zwerge aus Durins Volk übernehmen",
    });
    expect(confirm).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: /^Fähigkeiten/ }));
    await userEvent.click(canvas.getByRole("radio", { name: "Handwerk" }));
    expect(confirm).toBeEnabled();
    await userEvent.click(canvas.getByRole("radio", { name: "Reisen" }));
    expect(canvas.getByRole("radio", { name: "Handwerk" })).not.toBeChecked();
    await userEvent.click(confirm);
    expect(args.onSelect).toHaveBeenCalledWith(
      Cultures.find((item) => item.name === "Zwerge aus Durins Volk"),
      0,
      ["Ernst", "Gerissen"],
      [
        { name: CombatCapabilities.AXES, value: 2 },
        { name: CombatCapabilities.SWORDS, value: 1 },
      ],
      undefined,
      "Reisen",
    );
  },
};

export const Elben: StoryObj<typeof meta> = {
  name: "Elben: bevorzugte Fertigkeit wählen",
  args: {
    culture: "Elben aus Lindon",
    initialChoices: {
      attributeRow: 0,
      features: ["Feinsinnig", "Flink"],
      combatCapabilities: [
        { name: CombatCapabilities.BOWS, value: 2 },
        { name: CombatCapabilities.SPEARS, value: 1 },
      ],
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const confirm = canvas.getByRole("button", {
      name: "Elben aus Lindon übernehmen",
    });
    expect(confirm).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: /^Fähigkeiten/ }));
    await userEvent.click(canvas.getByRole("radio", { name: "Musizieren" }));
    expect(confirm).toBeEnabled();
    await userEvent.click(canvas.getByRole("radio", { name: "Wissen" }));
    expect(canvas.getByRole("radio", { name: "Musizieren" })).not.toBeChecked();
    await userEvent.click(confirm);
    expect(args.onSelect).toHaveBeenCalledWith(
      Cultures.find((item) => item.name === "Elben aus Lindon"),
      0,
      ["Feinsinnig", "Flink"],
      [
        { name: CombatCapabilities.BOWS, value: 2 },
        { name: CombatCapabilities.SPEARS, value: 1 },
      ],
      undefined,
      "Wissen",
    );
  },
};
