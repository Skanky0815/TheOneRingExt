import { Callings } from "../../assets/Callings";
import { CallingPreview, callingOptions } from "../../storybook/CardPreviews";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within, userEvent } from "storybook/test";
import { calling } from "../../storybook/fixtures";
import { selectCalling } from "../../storybook/interactions";
const meta = {
  title: "Charaktererstellung/Komponenten/Berufungskarte",
  id: "charaktererstellung-callingcard",
  parameters: {
    docs: {
      description: {
        component:
          "Berufungskarte mit bevorzugten Fertigkeiten, zusätzlichem Merkmal und Schattenpfad. Vor dem Übernehmen müssen die vorgesehenen bevorzugten Fertigkeiten ausgewählt werden. Die Auswahl wird anschließend gemeinsam mit der Berufung weitergegeben.",
      },
    },
  },
  argTypes: {
    calling: {
      description: "Berufung auswählen und die zugehörige Karte anzeigen.",
      control: "select",
      options: callingOptions,
    },
    selected: {
      control: false,
      table: { disable: true },
      description: "Markiert die bereits übernommene Berufung.",
    },
    onSelect: {
      description:
        "Übergibt die Berufung und die ausgewählten bevorzugten Fertigkeiten.",
    },
  },

  component: CallingPreview,
  args: { calling: calling.name, selected: false, onSelect: fn() },
} satisfies Meta<typeof CallingPreview>;
export default meta;

export const Default: StoryObj<typeof meta> = {
  name: "Interaktiv",
  parameters: {
    docs: {
      description: {
        story:
          "Wählt die erforderlichen bevorzugten Fertigkeiten und übernimmt anschließend die Berufung. Der Test prüft die übergebenen Daten.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const favorites = within(canvasElement).getByRole("button", {
      name: /Bevorzugte Fähigkeiten/,
    });
    await expect(favorites).toHaveStyle({ color: "rgb(136, 0, 0)" });
    await selectCalling(canvasElement);
    await expect(favorites).toHaveStyle({ color: "rgb(47, 82, 51)" });
    await expect(args.onSelect).toHaveBeenCalledWith(
      calling,
      calling.favoriteSkills.skills.slice(0, calling.favoriteSkills.limit),
    );
  },
};

export const Gelehrter: StoryObj<typeof meta> = {
  args: { calling: "Gelehrter" },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const calling = Callings.find((item) => item.name === "Gelehrter")!;
    const confirm = canvas.getByRole("button", {
      name: "Gelehrter übernehmen",
    });
    expect(confirm).toBeDisabled();
    for (const skill of calling.favoriteSkills.skills.slice(0, 2))
      await userEvent.click(canvas.getByRole("button", { name: skill }));
    expect(confirm).toBeEnabled();
    await userEvent.click(confirm);
    expect(args.onSelect).toHaveBeenCalledWith(
      calling,
      calling.favoriteSkills.skills.slice(0, 2),
    );
  },
};

export const Hüter: StoryObj<typeof meta> = {
  args: { calling: "Hüter" },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const calling = Callings.find((item) => item.name === "Hüter")!;
    const confirm = canvas.getByRole("button", { name: "Hüter übernehmen" });
    expect(confirm).toBeDisabled();
    for (const skill of calling.favoriteSkills.skills.slice(0, 2))
      await userEvent.click(canvas.getByRole("button", { name: skill }));
    expect(confirm).toBeEnabled();
    await userEvent.click(confirm);
    expect(args.onSelect).toHaveBeenCalledWith(
      calling,
      calling.favoriteSkills.skills.slice(0, 2),
    );
  },
};

export const Schatzsucher: StoryObj<typeof meta> = {
  args: { calling: "Schatzsucher" },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const calling = Callings.find((item) => item.name === "Schatzsucher")!;
    const confirm = canvas.getByRole("button", {
      name: "Schatzsucher übernehmen",
    });
    expect(confirm).toBeDisabled();
    for (const skill of calling.favoriteSkills.skills.slice(0, 2))
      await userEvent.click(canvas.getByRole("button", { name: skill }));
    expect(confirm).toBeEnabled();
    await userEvent.click(confirm);
    expect(args.onSelect).toHaveBeenCalledWith(
      calling,
      calling.favoriteSkills.skills.slice(0, 2),
    );
  },
};

export const Streiter: StoryObj<typeof meta> = {
  args: { calling: "Streiter" },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const confirm = canvas.getByRole("button", { name: "Streiter übernehmen" });
    await userEvent.click(canvas.getByRole("button", { name: "Athletik" }));
    await userEvent.click(canvas.getByRole("button", { name: "Jagen" }));
    expect(confirm).toBeDisabled();
    await userEvent.click(
      canvas.getByRole("button", {
        name: /^Zusätzliches Einzigartiges Merkmal/,
      }),
    );
    expect(canvas.getAllByRole("radio")).toHaveLength(6);
    await userEvent.click(canvas.getByRole("radio", { name: "Orks" }));
    expect(confirm).toBeEnabled();
    await userEvent.click(canvas.getByRole("radio", { name: "Untote" }));
    expect(canvas.getByRole("radio", { name: "Orks" })).not.toBeChecked();
    await userEvent.click(confirm);
    expect(args.onSelect).toHaveBeenCalledWith(
      Callings.find((item) => item.name === "Streiter"),
      ["Athletik", "Jagen"],
      "Untote",
    );
  },
};
