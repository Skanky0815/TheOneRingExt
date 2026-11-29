import { character } from "../../storybook/fixtures";
import {
  creationArgs,
  creationArgTypes,
  type CreationStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within, userEvent } from "storybook/test";
import { PreviousExperienceStep } from "./PreviousExperienceStep";
import { withPreparedCreation } from "../../storybook/decorators";
const meta: Meta<CreationStoryArgs<typeof PreviousExperienceStep>> = {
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
};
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

export const Buchbeispiel: StoryObj<typeof meta> = {
  name: "Wissen 1 auf 4: zehn Punkte und fünf Punkte Erstattung",
  args: {
    hero: {
      ...character,
      sheet: {
        ...character.sheet,
        skills: {
          ...character.sheet.skills,
          wits: character.sheet.skills.wits.map((skill) =>
            skill.name === "Wissen" ? { ...skill, value: 1 } : skill,
          ),
        },
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByText("Wissen", { exact: true }).parentElement!;
    // The locked-base rating renders custom boxes instead of radio inputs.
    const rating = row.lastElementChild!.firstElementChild!;
    expect(rating.children).toHaveLength(4);
    const fourth = rating.children[3] as HTMLElement;
    await userEvent.hover(fourth);
    expect(
      await within(canvasElement.ownerDocument.body).findByRole("tooltip"),
    ).toHaveTextContent("von 1 auf 4: 10 Punkte");
    await userEvent.click(fourth);
    expect(canvas.getByText("0 / 10 Punkte übrig")).toBeVisible();
    await userEvent.click(fourth);
    expect(canvas.getByText("5 / 10 Punkte übrig")).toBeVisible();
    await userEvent.click(fourth);
    await userEvent.click(canvas.getByRole("button", { name: "weiter" }));
    await expect(args.onNext).toHaveBeenCalledTimes(1);
  },
};
export const Ranggrenzen: StoryObj<typeof meta> = {
  name: "Ranggrenzen und unerschwingliche Steigerung",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const skill = within(
      canvas.getByText("Handwerk", { exact: true }).parentElement!,
    );
    expect(
      skill.queryByRole("radio", { name: "5 Stars" }),
    ).not.toBeInTheDocument();
    skill.getByRole("radio", { name: "4 Stars" }).focus();
    await userEvent.keyboard("[Space]");
    expect(canvas.getByText("10 / 10 Punkte übrig")).toBeVisible();
    skill.getByRole("radio", { name: "3 Stars" }).focus();
    await userEvent.keyboard("[Space]");
    expect(canvas.getByText("4 / 10 Punkte übrig")).toBeVisible();
    const combat = within(
      canvas.getByText("Schwerter", { exact: true }).parentElement!,
    );
    expect(
      combat.queryByRole("radio", { name: "4 Stars" }),
    ).not.toBeInTheDocument();
    combat.getByRole("radio", { name: "3 Stars" }).focus();
    await userEvent.keyboard("[Space]");
    expect(canvas.getByText("4 / 10 Punkte übrig")).toBeVisible();
  },
};
