import {
  creationArgs,
  creationArgTypes,
  type CreationStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { RewardBenefitStep } from "./RewardBenefitStep";
import { withPreparedCreation } from "../../storybook/decorators";
const meta = {
  title: "Charaktererstellung/Schritte/Belohnung und Vorteil",
  id: "charaktererstellung-schritte-rewardbenefitstep",
  parameters: {
    docs: {
      description: {
        component:
          "Auswahl einer Anfangsbelohnung und eines dazu passenden vorhandenen Ausrüstungsstücks. Die Beschreibungen stammen aus den hinterlegten Spieldaten. Der daneben vorgesehene Bereich für Vorteile ist noch leer; der Schritt kann derzeit auch ohne Auswahl fortgesetzt werden.",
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

  component: RewardBenefitStep,
  decorators: [withPreparedCreation],
  args: { ...creationArgs, onNext: fn(), onBack: fn() },
} satisfies Meta<CreationStoryArgs<typeof RewardBenefitStep>>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  name: "Interaktiv",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "Anfangsbelohnung" }),
    ).toBeVisible();
  },
};
