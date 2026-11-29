import {
  creationArgs,
  creationArgTypes,
  type CreationStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { PreviousExperienceStep } from "./PreviousExperienceStep";
import { withPreparedCreation } from "../../storybook/decorators";
const meta = {
  title: "Charaktererstellung/Schritte/Erfahrung",
  id: "charaktererstellung-schritte-previousexperiencestep",
  parameters: {
    docs: {
      description: {
        component:
          "Verteilt die im aktuellen Erstellungsablauf vorgesehenen Erfahrungspunkte auf Fertigkeiten und Kampffähigkeiten. Basiswerte bleiben gesperrt, die verbleibenden Punkte werden angezeigt. Änderungen werden erst mit „weiter“ in den Erstellungskontext übernommen. Nach dem Zurückgehen gelten weiterhin die ursprünglichen kulturellen Basiswerte; bereits ausgegebene Punkte werden nicht erneut gewährt. Die Story startet mit vorbereiteten Charakterdaten.",
      },
    },
  },
  argTypes: {
    ...creationArgTypes,
    onNext: { description: "Setzt den übergeordneten Erstellungsablauf fort." },
    onBack: {
      description:
        "Kehrt zum vorherigen Schritt zurück oder schließt die Erstellung.",
    },
  },

  component: PreviousExperienceStep,
  decorators: [withPreparedCreation],
  args: { ...creationArgs, onNext: fn(), onBack: fn() },
} satisfies Meta<CreationStoryArgs<typeof PreviousExperienceStep>>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  name: "Interaktiv",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "Bisherige Erfahrung" }),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "weiter" })).toBeDisabled();
  },
};
