import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Alert, Button, Stack } from "@mui/material";
import useCreate from "../hook/useCreate";
import { withCreation } from "../../storybook/decorators";
import { culture } from "../../storybook/fixtures";
import { Callings } from "../../assets/Callings";
import { CombatCapabilities } from "../../assets/CombatCapabilities";
import { ALL_WEAPONS } from "../../assets/WarGear";
import { ALL_REWARDS } from "../../assets/Rewards";
import store, { requests } from "../../storybook/characterStore";
import obr from "../../storybook/obr";
import type { Character } from "../../character-sheet/context/CharacterSheetContext";

const features = culture.distinctiveFeatures.features
  .slice(0, culture.distinctiveFeatures.limit)
  .map((feature) => feature.name);
const combat = [
  { name: CombatCapabilities.SWORDS, value: 2 },
  { name: CombatCapabilities.BOWS, value: 1 },
];
const zeroSkill = Object.values(culture.skills)
  .flat()
  .find((skill) => skill.value === 0)!;
function Controls() {
  const context = useCreate();
  const chooseCulture = (attribute: "strength" | "heart" | "wits") =>
    context.addCulture(culture, 0, features, combat, attribute);
  const chooseCalling = (index: number) =>
    context.addCalling(
      Callings[index],
      Callings[index].favoriteSkills.skills.slice(
        0,
        Callings[index].favoriteSkills.limit,
      ),
    );
  const prepare = () => {
    chooseCulture("strength");
    chooseCalling(0);
    context.setSkillValue(zeroSkill, 4);
    const sword = ALL_WEAPONS.find((weapon) => weapon.name === "Schwert")!;
    context.addWeapon(sword);
    context.addReward(
      ALL_REWARDS.find((reward) => reward.type === "pierce")!,
      sword,
    );
    context.setPatron("bilbo", 4);
    context.addPersonality("  Testheld  ");
  };
  return (
    <Stack spacing={1}>
      <Button onClick={prepare}>Testheld vorbereiten</Button>
      <Button
        onClick={() =>
          context.addCulture(
            { ...culture, skills: { ...culture.skills, heart: [] } },
            0,
            features,
            combat,
            "strength",
          )
        }
      >
        Unvollständige Kultur übernehmen
      </Button>
      <Button onClick={() => chooseCulture("strength")}>Gabe Kraft</Button>
      <Button onClick={() => chooseCulture("heart")}>Gabe Mut</Button>
      <Button onClick={() => chooseCulture("wits")}>Gabe Verstand</Button>
      <Button onClick={() => chooseCalling(0)}>Befehlshaber wählen</Button>
      <Button onClick={() => chooseCalling(1)}>Bote wählen</Button>
      <Button
        onClick={() =>
          context.addCulture(
            { ...culture, name: "Andere Testkultur" },
            0,
            culture.distinctiveFeatures.features
              .slice(-2)
              .map((feature) => feature.name),
            combat,
            "strength",
          )
        }
      >
        Andere Testkultur
      </Button>
      <Button onClick={() => context.setPatron("balin", 4)}>
        Balin wählen
      </Button>
      <Button onClick={() => context.setPatron("bilbo", 4)}>
        Bilbo wählen
      </Button>
      <Button onClick={context.saveCharacter}>Speichern</Button>
      {context.creationError && (
        <Alert severity="error">{context.creationError}</Alert>
      )}
      <pre data-testid="creation-character">
        {JSON.stringify(context.character, null, 2)}
      </pre>
    </Stack>
  );
}
const meta = {
  title: "Charaktererstellung/Tests/Erstellungszustand",
  id: "charaktererstellung-zustand",
  component: Controls,
  decorators: [withCreation],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component:
          "Entwicklungsansicht für den echten Erstellungskontext: Quellenwechsel, wiederholte Attribute/Gönnerwahl, Speicherprüfung und Doppelklicks. Vorläufig freigegebene Gönnerdaten; allgemeine Vorteile sind noch offen.",
      },
    },
  },
} satisfies Meta<typeof Controls>;
export default meta;
type Story = StoryObj<typeof meta>;
const read = (element: HTMLElement) =>
  JSON.parse(
    within(element).getByTestId("creation-character").textContent!,
  ) as Character;

export const RejectIncompleteCulture: Story = {
  name: "Unvollständige Kultur ablehnen",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Testheld vorbereiten" }),
    );
    const before = read(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Unvollständige Kultur übernehmen" }),
    );
    await expect(read(canvasElement)).toEqual(before);
    await expect(obr.notification.show).toHaveBeenCalledWith(
      "Die ausgewählte Kultur ist noch unvollständig.",
      "ERROR",
    );
  },
};

export const SourceChanges: Story = {
  name: "Auswahlen wechseln",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Testheld vorbereiten" }),
    );
    const base = culture.attributeTables[0];
    await expect(read(canvasElement).sheet.strength).toBe(base.strength + 1);
    for (const [button, expected] of [
      [
        "Gabe Mut",
        { strength: base.strength, heart: base.heart + 1, wits: base.wits },
      ],
      [
        "Gabe Verstand",
        { strength: base.strength, heart: base.heart, wits: base.wits + 1 },
      ],
    ] as const) {
      await userEvent.click(canvas.getByRole("button", { name: button }));
      await userEvent.click(canvas.getByRole("button", { name: button }));
      const hero = read(canvasElement);
      await expect(hero.sheet).toMatchObject({
        ...expected,
        endurance: culture.derivedStats.endurance + expected.strength,
        hope: culture.derivedStats.hope + expected.heart,
        parry: culture.derivedStats.parry + expected.wits,
      });
      await expect(
        Object.values(hero.sheet.skills)
          .flat()
          .find((skill) => skill.name === zeroSkill.name)?.value,
      ).toBe(4);
    }
    await userEvent.click(canvas.getByRole("button", { name: "Bote wählen" }));
    await userEvent.click(canvas.getByRole("button", { name: "Bote wählen" }));
    await expect(read(canvasElement).sheet.features).toEqual([
      ...features,
      Callings[1].distinctiveFeature.name,
    ]);
    await expect(
      read(canvasElement).sheet.skills.heart.find(
        (skill) => skill.name === "Ermutigen",
      )?.favorite,
    ).toBe(false);
    await userEvent.click(canvas.getByRole("button", { name: "Balin wählen" }));
    await userEvent.click(canvas.getByRole("button", { name: "Balin wählen" }));
    await expect(read(canvasElement).sheet.fellowship).toBe(5);
    await userEvent.click(canvas.getByRole("button", { name: "Bilbo wählen" }));
    await expect(read(canvasElement).sheet.fellowship).toBe(6);
    await userEvent.click(
      canvas.getByRole("button", { name: "Andere Testkultur" }),
    );
    await expect(read(canvasElement).sheet.features).toEqual([
      ...culture.distinctiveFeatures.features
        .slice(-2)
        .map((feature) => feature.name),
      Callings[1].distinctiveFeature.name,
    ]);
    await expect(
      Object.values(read(canvasElement).sheet.skills)
        .flat()
        .find((skill) => skill.name === zeroSkill.name)?.value,
    ).toBe(0);
  },
};
export const SaveGuardAndDoubleClick: Story = {
  name: "Pflichtprüfung und Doppelklick",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "Bitte einen Namen",
    );
    await expect(
      requests.filter((request) => request.method === "post"),
    ).toHaveLength(0);
    await userEvent.click(
      canvas.getByRole("button", { name: "Testheld vorbereiten" }),
    );
    await userEvent.dblClick(canvas.getByRole("button", { name: "Speichern" }));
    await waitFor(() =>
      expect(
        requests.filter((request) => request.method === "post"),
      ).toHaveLength(1),
    );
    await expect(
      requests.find((request) => request.method === "post")?.data,
    ).toMatchObject({
      name: "Testheld",
      sheet: { patreon: "Bilbo Beutlin", fellowship: 6 },
    });
  },
};

export const StorageFailureCanBeRetried: Story = {
  name: "Speicherfehler erneut versuchen",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Testheld vorbereiten" }),
    );
    const create = store.create;
    try {
      store.create = async () => {
        throw new Error("Test: Speicher nicht verfügbar");
      };
      await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
      await expect(await canvas.findByRole("alert")).toHaveTextContent(
        "Speicher nicht verfügbar",
      );
      await expect(
        requests.filter((request) => request.method === "post"),
      ).toHaveLength(0);
      store.create = create;
      await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
      await waitFor(() =>
        expect(
          requests.filter((request) => request.method === "post"),
        ).toHaveLength(1),
      );
    } finally {
      store.create = create;
    }
  },
};
export const CloseFailureDoesNotDuplicateHero: Story = {
  name: "Schließfehler ohne doppelten Helden",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Testheld vorbereiten" }),
    );
    obr.popover.close.mockRejectedValueOnce(
      new Error("Test: Popover kann nicht schließen"),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "Der Charakter wurde gespeichert",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
    await expect(
      requests.filter((request) => request.method === "post"),
    ).toHaveLength(1);
  },
};

export const NotificationFailureStillCloses: Story = {
  name: "Fehlende Erfolgsmeldung verhindert Schließen nicht",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Testheld vorbereiten" }),
    );
    obr.notification.show.mockRejectedValueOnce(
      new Error("Test: Meldung nicht verfügbar"),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
    await waitFor(() =>
      expect(obr.popover.close).toHaveBeenCalledWith("character-create"),
    );
    expect(requests.filter((r) => r.method === "post")).toHaveLength(1);
    expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
  },
};
