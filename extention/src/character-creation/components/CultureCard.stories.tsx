import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { CultureCard } from "./CultureCard";
import { culture } from "../../storybook/fixtures";
import { selectCulture } from "../../storybook/interactions";
const meta = {
  title: "Charaktererstellung/CultureCard",
  parameters: {
    docs: {
      description: {
        component:
          "Kulturkarte mit Beschreibung und Reitern für Attribute, abgeleitete Werte, Fertigkeiten, Kampffähigkeiten und Merkmale. Die Karte lässt sich erst übernehmen, wenn ihre Auswahlbedingungen erfüllt sind. Die Story verwendet die hinterlegten Waldläufer-Daten; der Würfelknopf benötigt eine DicePlus-Antwort und wird hier nicht simuliert.",
      },
    },
  },
  argTypes: {
    culture: {
      description: "Hinterlegte Kultur mit ihren Auswahlmöglichkeiten.",
    },
    selected: { description: "Markiert die bereits übernommene Kultur." },
    onSelect: {
      description:
        "Übergibt Kultur, Attributreihen-Index, Merkmale und Kampffähigkeiten.",
    },
  },

  component: CultureCard,
  args: { culture, selected: false, onSelect: fn() },
} satisfies Meta<typeof CultureCard>;
export default meta;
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
