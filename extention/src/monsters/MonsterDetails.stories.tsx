import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { findMonster, MONSTERS } from "./catalog";
import { MonsterDetails } from "./MonsterDetails";

function MonsterPreview({
  monsterId,
  isGameMaster,
}: {
  monsterId: string;
  isGameMaster: boolean;
}) {
  const monster = findMonster(monsterId)!;
  return <MonsterDetails monster={monster} isGameMaster={isGameMaster} />;
}
const meta = {
  title: "Spielleitung/Monster/Info-Karte",
  component: MonsterPreview,
  args: { monsterId: "orc-soldier", isGameMaster: true },
  argTypes: {
    monsterId: {
      control: {
        type: "select",
        labels: Object.fromEntries(MONSTERS.map(({ id, name }) => [id, name])),
      },
      options: MONSTERS.map(({ id }) => id),
    },
    isGameMaster: {
      control: "boolean",
      description:
        "Zeigt die zusätzlichen Werte und Fähigkeiten der Spielleitung.",
    },
  },
} satisfies Meta<typeof MonsterPreview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Info: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const monster = findMonster(args.monsterId)!;
    const firstAbility = `${monster.abilities[0].name}${monster.abilities[0].optional ? " · optional" : ""}:`;
    const title = canvas.getByRole("heading", { name: monster.name });
    const image = canvas.getByRole("img", { name: monster.ambienceAlt });
    expect(title).toBeVisible();
    expect(
      image.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(image.getBoundingClientRect().width).toBeLessThanOrEqual(180);
    expect(image.getBoundingClientRect().right).toBeLessThanOrEqual(
      title.getBoundingClientRect().left,
    );
    expect(canvas.queryByRole("spinbutton")).not.toBeInTheDocument();
    expect(canvas.getByText(monster.description)).toBeVisible();
    if (args.isGameMaster) {
      expect(canvas.getByText(firstAbility)).toBeVisible();
      expect(canvas.getAllByRole("definition")).toHaveLength(6);
      expect(
        canvas.queryByText("Spielleitung", { exact: true }),
      ).not.toBeInTheDocument();
      const [attribute, ...values] = canvas
        .getAllByRole("definition")
        .map((element) => element.getBoundingClientRect());
      expect(attribute.bottom).toBeLessThan(values[0].top);
      expect(attribute.width).toBeGreaterThan(values[0].width);
      expect(attribute.left).toBeGreaterThan(
        title.getBoundingClientRect().right,
      );
      const fluff = canvas
        .getByText(monster.description)
        .getBoundingClientRect();
      expect(fluff.top).toBeGreaterThanOrEqual(
        title.getBoundingClientRect().bottom,
      );
      expect(fluff.right).toBeLessThan(attribute.left);
      expect(
        values.every((bounds) => Math.abs(bounds.top - values[0].top) < 1),
      ).toBe(true);
    } else expect(canvas.queryByText(firstAbility)).not.toBeInTheDocument();
  },
};
