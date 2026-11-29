import { getSheetAttributeTargetNumber } from "../../character-sheet/helper/attributeCheck";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Alert, Button, Stack } from "@mui/material";
import useCreate from "../hook/useCreate";
import { withCreation } from "../../storybook/decorators";
import { culture } from "../../storybook/fixtures";
import { Cultures } from "../../assets/Cultuers";
import { Callings } from "../../assets/Callings";
import { CombatCapabilities } from "../../assets/CombatCapabilities";
import { ALL_WEAPONS, ALL_SHIELDS } from "../../assets/WarGear";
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
    context.addCulture(culture, 0, features, combat, attribute, "Jagen");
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
    context.setVirtue({ id: "sure-shot" });
    Object.values(culture.skills)
      .flat()
      .filter((skill) => skill.value === 0)
      .slice(0, 3)
      .forEach((skill, index) => context.setSkillValue(skill, 3 - index));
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
      {(["confidence", "hardiness", "nimbleness", "sure-shot"] as const).map(
        (id) => (
          <Button key={id} onClick={() => context.setVirtue({ id })}>
            Vorteil {id}
          </Button>
        ),
      )}
      <Button
        onClick={() => context.setVirtue({ id: "prowess", attribute: "heart" })}
      >
        Vorteil Tüchtigkeit Mut
      </Button>
      <Button
        onClick={() =>
          context.setVirtue({ id: "mastery", skills: ["Handwerk", "Heilen"] })
        }
      >
        Vorteil Können
      </Button>
      {[undefined, "Orks", "Trolle"].map((enemy) => (
        <Button
          key={enemy ?? "none"}
          onClick={() =>
            context.addCalling(
              Callings.find((item) => item.name === "Streiter")!,
              ["Athletik", "Jagen"],
              enemy,
            )
          }
        >
          Streiter: {enemy ?? "ohne Feindart"}
        </Button>
      ))}
      <Button
        onClick={() =>
          context.addCulture(
            Cultures.find(
              (entry) => entry.name === "Hobbits aus dem Auenland",
            )!,
            0,
            ["Ehrenhaft", "Eifrig"],
            combat,
            undefined,
            "Heimlichkeit",
          )
        }
      >
        Hobbit wählen
      </Button>
      {["Schwert", "Kurzschwert"].map((name) => (
        <Button
          key={name}
          onClick={() =>
            context.addWeapon(ALL_WEAPONS.find((entry) => entry.name === name)!)
          }
        >
          {name} übernehmen
        </Button>
      ))}
      <Button
        onClick={() =>
          context.addShield(
            ALL_SHIELDS.find((entry) => entry.name === "Großes Schild")!,
          )
        }
      >
        Großes Schild übernehmen
      </Button>
      {["Athletik", "Ermutigen"].map((favorite) => (
        <Button
          key={favorite}
          onClick={() => {
            const bardings = Cultures.find(
              (item) => item.name === "Bardinger",
            )!;
            context.addCulture(
              bardings,
              0,
              ["Eifrig", "Groß"],
              [
                { name: CombatCapabilities.BOWS, value: 2 },
                { name: CombatCapabilities.SWORDS, value: 1 },
              ],
              undefined,
              favorite,
            );
          }}
        >
          Bardinger mit {favorite}
        </Button>
      ))}
      <Button
        onClick={() =>
          context.addCulture(
            { ...culture, skills: { ...culture.skills, heart: [] } },
            0,
            features,
            combat,
            "strength",
            "Jagen",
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
            "Jagen",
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
      ).toBe(3);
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

export const BardingerFertigkeit: Story = {
  name: "Bardinger: kulturelle Fertigkeitswahl übernehmen",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Bardinger mit Athletik" }),
    );
    let hero = read(canvasElement);
    expect(hero.sheet).toMatchObject({
      culture: "Bardinger",
      blessing: "Standhaft",
      strength: 5,
      heart: 7,
      wits: 2,
      endurance: 25,
      hope: 15,
      parry: 14,
    });
    expect(
      hero.sheet.skills.strength.find((skill) => skill.name === "Athletik")!
        .favorite,
    ).toBe(true);
    expect(
      hero.sheet.skills.heart.find((skill) => skill.name === "Ermutigen")!
        .favorite,
    ).toBe(false);
    await userEvent.click(
      canvas.getByRole("button", { name: "Bardinger mit Ermutigen" }),
    );
    hero = read(canvasElement);
    expect(
      hero.sheet.skills.strength.find((skill) => skill.name === "Athletik")!
        .favorite,
    ).toBe(false);
    expect(
      hero.sheet.skills.heart.find((skill) => skill.name === "Ermutigen")!
        .favorite,
    ).toBe(true);
    await userEvent.click(
      canvas.getByRole("button", { name: "Befehlshaber wählen" }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Bardinger mit Athletik" }),
    );
    hero = read(canvasElement);
    expect(
      hero.sheet.skills.strength.find((skill) => skill.name === "Athletik")!
        .favorite,
    ).toBe(true);
    expect(
      hero.sheet.skills.heart.find((skill) => skill.name === "Ermutigen")!
        .favorite,
    ).toBe(true);
    expect(hero.sheet.features).toEqual(["Eifrig", "Groß", "Führung"]);
  },
};

export const HobbitEquipmentGuard: Story = {
  name: "Hobbit: Ausrüstung im echten Kontext prüfen",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Hobbit wählen" }),
    );
    const before = read(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Schwert übernehmen" }),
    );
    expect(await canvas.findByRole("alert")).toHaveTextContent("Halblinge");
    expect(read(canvasElement)).toEqual(before);
    await userEvent.click(
      canvas.getByRole("button", { name: "Großes Schild übernehmen" }),
    );
    expect(await canvas.findByRole("alert")).toHaveTextContent(
      "kein großes Schild",
    );
    expect(read(canvasElement)).toEqual(before);
    await userEvent.click(
      canvas.getByRole("button", { name: "Kurzschwert übernehmen" }),
    );
    expect(
      read(canvasElement).sheet.weapons.some(
        (item) => item.name === "Kurzschwert",
      ),
    ).toBe(true);
    expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
  },
};

export const StreiterFeindwissen: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Testheld vorbereiten" }),
    );
    const before = read(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Streiter: ohne Feindart" }),
    );
    expect(read(canvasElement)).toEqual(before);
    expect(canvas.getByRole("alert")).toHaveTextContent("Feindart");
    for (const enemy of ["Orks", "Trolle"]) {
      await userEvent.click(
        canvas.getByRole("button", { name: `Streiter: ${enemy}` }),
      );
      const hero = read(canvasElement);
      expect(hero.sheet.shadowPath).toBe("Fluch der Rache");
      expect(
        hero.sheet.features.filter((name) => name.startsWith("Feindwissen")),
      ).toEqual([`Feindwissen: ${enemy}`]);
      expect(hero.sheet.features).not.toContain("Führung");
    }
    await userEvent.click(canvas.getByRole("button", { name: "Bote wählen" }));
    const hero = read(canvasElement);
    expect(hero.sheet.features).toContain("Volkskunde");
    expect(
      hero.sheet.features.some((name) => name.startsWith("Feindwissen")),
    ).toBe(false);
  },
};

export const VorteileWechseln: Story = {
  name: "Anfangsvorteile wechseln ohne Stapelung",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Testheld vorbereiten" }),
    );
    const base = read(canvasElement).sheet;
    for (let i = 0; i < 2; i++)
      await userEvent.click(
        canvas.getByRole("button", { name: "Vorteil confidence" }),
      );
    expect(read(canvasElement).sheet.hope).toBe(base.hope + 2);
    expect(read(canvasElement).sheet.currentStats).toEqual(base.currentStats);
    await userEvent.click(
      canvas.getByRole("button", { name: "Vorteil hardiness" }),
    );
    expect(read(canvasElement).sheet.hope).toBe(base.hope);
    expect(read(canvasElement).sheet.endurance).toBe(base.endurance + 2);
    await userEvent.click(
      canvas.getByRole("button", { name: "Vorteil nimbleness" }),
    );
    expect(read(canvasElement).sheet.parry).toBe(base.parry + 1);
    expect(read(canvasElement).sheet.endurance).toBe(base.endurance);
    await userEvent.click(
      canvas.getByRole("button", { name: "Vorteil Tüchtigkeit Mut" }),
    );
    expect(read(canvasElement).sheet.heart).toBe(base.heart);
    expect(
      getSheetAttributeTargetNumber(read(canvasElement).sheet, "heart"),
    ).toBe(19 - base.heart);
    await userEvent.click(
      canvas.getByRole("button", { name: "Vorteil Können" }),
    );
    expect(
      read(canvasElement).sheet.skills.strength.find(
        (skill) => skill.name === "Handwerk",
      )!.favorite,
    ).toBe(true);
    await userEvent.click(
      canvas.getByRole("button", { name: "Vorteil confidence" }),
    );
    expect(
      read(canvasElement).sheet.skills.strength.find(
        (skill) => skill.name === "Handwerk",
      )!.favorite,
    ).toBe(false);
    await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
    await waitFor(() =>
      expect(
        requests.find((request) => request.method === "post")?.data,
      ).toMatchObject({
        sheet: {
          hope: base.hope + 2,
          initialVirtue: { id: "confidence" },
          wisdom: 1,
          valour: 1,
          currentStats: { hope: base.hope + 2 },
        },
      }),
    );
  },
};
