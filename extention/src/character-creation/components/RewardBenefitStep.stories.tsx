import { character } from "../../storybook/fixtures";
import {
  creationArgs,
  creationArgTypes,
  type CreationStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within, userEvent } from "storybook/test";
import { RewardBenefitStep } from "./RewardBenefitStep";
import { withPreparedCreation } from "../../storybook/decorators";
const meta = {
  title: "Charaktererstellung/Schritte/Belohnung und Vorteil",
  id: "charaktererstellung-schritte-rewardbenefitstep",
  parameters: {
    docs: {
      description: {
        component:
          "Auswahl einer Anfangsbelohnung und eines dazu passenden vorhandenen Ausrüstungsstücks. Die Beschreibungen stammen aus den hinterlegten Spieldaten. Zusätzlich ist genau ein gültiger Anfangsvorteil erforderlich. Können verlangt zwei Fertigkeiten, Tüchtigkeit ein Attribut.",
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

export const Pflichtauswahl: StoryObj<typeof meta> = {
  name: "Vorteil und erforderliche Zusatzwahl",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Verstärkt (Shield)" }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: character.sheet.shield!.name }),
    );
    const next = canvas.getByRole("button", { name: "weiter" });
    expect(next).toBeDisabled();
    await userEvent.click(canvas.getByRole("radio", { name: "Können" }));
    await userEvent.click(canvas.getByRole("button", { name: "Handwerk" }));
    expect(next).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Heilen" }));
    expect(next).toBeEnabled();
    await userEvent.click(canvas.getByRole("radio", { name: "Tüchtigkeit" }));
    expect(next).toBeDisabled();
    await userEvent.click(canvas.getByRole("radio", { name: "Mut" }));
    expect(next).toBeEnabled();
    await userEvent.click(canvas.getByRole("radio", { name: "Zähigkeit" }));
    expect(next).toBeEnabled();
  },
};
