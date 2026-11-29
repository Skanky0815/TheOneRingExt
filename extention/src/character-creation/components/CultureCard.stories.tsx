import { CulturePreview, cultureOptions } from "../../storybook/CardPreviews";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Cultures, type Culture } from "../../assets/Cultuers";
import { culture } from "../../storybook/fixtures";
import { selectCulture } from "../../storybook/interactions";
const meta = {
  title: "Charaktererstellung/CultureCard",
  parameters: {
    docs: {
      description: {
        component:
          "Kulturkarte mit Beschreibung und Reitern für Attribute, abgeleitete Werte, Fertigkeiten, Kampffähigkeiten und Merkmale. Die Karte lässt sich erst übernehmen, wenn ihre Auswahlbedingungen erfüllt sind. Die Story verwendet die hinterlegten Waldläufer-Daten; der Würfelknopf wählt die Attributreihe mit einem eigenen W6.",
      },
    },
  },
  argTypes: {
    culture: {
      description: "Kultur auswählen und die zugehörige Karte anzeigen.",
      control: "select",
      options: cultureOptions,
    },
    selected: { description: "Markiert die bereits übernommene Kultur." },
    onSelect: {
      description:
        "Übergibt Kultur, Attributreihen-Index, Merkmale und Kampffähigkeiten.",
    },
  },

  component: CulturePreview,
  args: { culture: culture.name, selected: false, onSelect: fn() },
} satisfies Meta<typeof CulturePreview>;
export default meta;
export const Vorschau: StoryObj<typeof meta> = {};
export const Erweiterungsvorschau: StoryObj<typeof meta> = {
  args: { culture: "Zwerge aus Nogrod und Belegost" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(
      canvas.getByRole("heading", { name: "Zwerge aus Nogrod und Belegost" }),
    ).toBeVisible();
    expect(canvas.getByText("Noch nicht verfügbar")).toBeVisible();
    expect(canvas.queryByRole("combobox")).not.toBeInTheDocument();
  },
};

export const Selection: StoryObj<typeof meta> = {
  parameters: {
    docs: {
      description: {
        story:
          "Vervollständigt die Kulturkarte mit Attributreihe, Kampffähigkeiten und Merkmalen und prüft die übergebenen Auswahlen.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    await selectCulture(canvasElement);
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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Attributreihe auswürfeln" }),
    );
    const selected = canvas
      .getAllByRole("checkbox")
      .filter((input) => (input as HTMLInputElement).checked);
    await expect(selected).toHaveLength(1);
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
  },
};
