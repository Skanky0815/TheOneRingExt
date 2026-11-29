import type { Character } from "../character-sheet/context/CharacterSheetContext";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import CharacterCreation from "./CharacterCreation";
import { withCreation } from "../storybook/decorators";
import {
  selectCulture,
  selectCalling,
  checkStepViewport,
} from "../storybook/interactions";
import { culture, calling } from "../storybook/fixtures";
import { requests } from "../storybook/characterStore";
import obr from "../storybook/obr";
const meta = {
  title: "Charaktererstellung/Ablauf",
  id: "abläufe-charaktererstellung",
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component:
          "Zusammenhängender Ablauf von der Kultur- und Berufungswahl über Erfahrung und Ausrüstung bis zum Namen und Speichern. „Initial“ eignet sich zum manuellen Ausprobieren; „Complete“ führt den vorhandenen Ablauf automatisch aus. Der echte Erstellungskontext wird verwendet, gespeichert wird ausschließlich im lokalen Speicher-Mock. Noch leere Spielschritte bleiben als solche sichtbar.",
      },
    },
    layout: "fullscreen",
  },

  component: CharacterCreation,
  decorators: [withCreation],
} satisfies Meta<typeof CharacterCreation>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Initial: Story = {
  name: "Interaktiv",
  parameters: {
    docs: {
      description: {
        story:
          "Startet ohne Auswahl. Zum Ausprobieren zunächst eine Kulturkarte auswählen, dann Attribute, Kampffähigkeiten und Merkmale festlegen und die Kultur übernehmen.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    await checkStepViewport(canvasElement);
    await expect(
      within(canvasElement).getByRole("button", {
        name: /^(weiter|Charakter speichern)$/,
      }),
    ).toBeDisabled();
    await userEvent.click(
      within(canvasElement).getByRole("button", {
        name: "Charaktererstellung schließen",
      }),
    );
    await waitFor(() =>
      expect(obr.popover.close).toHaveBeenCalledWith("character-create"),
    );
  },
};
const completeWithWeaponReward = (
  rewardName: "Scharf" | "Schwer" | "Tödlich",
): Story => ({
  parameters: {
    docs: {
      description: {
        story: `Regressionstest für Issue #13: Erstellt einen Helden mit Schwert, Langschwert und Lederwams. Wiederholte Belohnungsauswahl sowie Wechsel von Waffe und Belohnungsart dürfen weder Ausrüstung entfernen noch Boni stapeln. Gespeichert wird abschließend ${rewardName}.`,
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = async () => {
      await waitFor(() =>
        expect(
          canvas.getAllByRole("button", {
            name: /^(weiter|Charakter speichern)$/,
          }),
        ).toHaveLength(1),
      );
      await checkStepViewport(canvasElement);
      await userEvent.click(
        canvas.getByRole("button", { name: /^(weiter|Charakter speichern)$/ }),
      );
    };
    await selectCulture(canvasElement);
    await next();
    await canvas.findByRole("heading", { name: "Berufungen" });
    await selectCalling(canvasElement);
    await next();
    await canvas.findByRole("heading", { name: "Bisherige Erfahrung" });
    await waitFor(() =>
      expect(
        canvas.getAllByRole("button", {
          name: /^(weiter|Charakter speichern)$/,
        }),
      ).toHaveLength(1),
    );
    await expect(
      canvas.getByRole("button", { name: /^(weiter|Charakter speichern)$/ }),
    ).toBeDisabled();
    const zeroSkill = [
      ...culture.skills.strength,
      ...culture.skills.heart,
      ...culture.skills.wits,
    ].find((s) => s.value === 0)!;
    const row = canvas.getByText(zeroSkill.name, {
      exact: true,
    }).parentElement!;
    within(row).getByRole("radio", { name: "4 Stars" }).focus();
    await userEvent.keyboard("[Space]");
    await expect(canvas.getByText("0 / 10 Punkte übrig")).toBeVisible();
    await next();
    await canvas.findByRole("heading", { name: "Anfängliche Ausrüstung" });
    await userEvent.click(
      canvas.getByRole("button", { name: "Schwert auswählen" }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Langschwert auswählen" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Rüstung" }));
    await userEvent.click(
      canvas.getByRole("button", { name: "Lederwams auswählen" }),
    );
    await next();
    await canvas.findByRole("heading", { name: "Anfangsbelohnung" });
    const equipmentLabel = within(
      canvas
        .getByText("Ausrüstung", { exact: true })
        .closest(".MuiStepLabel-label") as HTMLElement,
    );
    await expect(
      equipmentLabel.getByText("Schwert, Langschwert, Lederwams", {
        exact: true,
      }),
    ).toBeVisible();
    const selectWeaponReward = async (name: string) => {
      await userEvent.click(
        canvas.getByRole("button", { name: `${name} (Weapon)` }),
      );
      const target = await canvas.findByRole("button", {
        name: "Langschwert",
      });
      // Eine Auswahl pro Waffe, auch wenn sie mehrere Verletzungsvarianten hat.
      await expect(
        canvas.getAllByRole("button", { name: "Langschwert" }),
      ).toHaveLength(1);
      await userEvent.click(target);
      await userEvent.click(target);
      await userEvent.click(canvas.getByRole("button", { name: "Schwert" }));
      await userEvent.click(target);
    };
    for (const name of ["Schwer", "Tödlich", "Scharf"])
      await selectWeaponReward(name);
    await userEvent.click(
      canvas.getByRole("button", { name: "Gut sitzend (Armor, Helm)" }),
    );
    await userEvent.click(
      await canvas.findByRole("button", { name: "Lederwams" }),
    );
    await selectWeaponReward(rewardName);
    await next();
    await canvas.findByRole("heading", { name: "Gönner" });
    const rewardLabel = within(
      canvas
        .getByText("Belohnung und Vorteil", {
          exact: true,
          selector: ".MuiStepLabel-label",
        })
        .closest(".MuiStepLabel-label") as HTMLElement,
    );
    await expect(
      rewardLabel.getByText(`${rewardName} Langschwert`, { exact: true }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Bilbo Beutlin" }),
    );
    await userEvent.type(
      canvas.getByRole("spinbutton", { name: "Gemeinschaft ohne Gönnerbonus" }),
      "4",
    );
    await next();
    await userEvent.type(
      await canvas.findByRole("textbox", { name: "Name" }),
      "Alaric",
    );
    const patronLabel = within(
      canvas
        .getByText("Gönner", { exact: true, selector: ".MuiStepLabel-label" })
        .closest(".MuiStepLabel-label") as HTMLElement,
    );
    await expect(
      patronLabel.getByText("Bilbo Beutlin", { exact: true }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Männlich auswählen" }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Männlich auswählen" }),
      ).toHaveAttribute("aria-pressed", "true"),
    );
    await waitFor(() =>
      expect(canvas.getAllByRole("button", { name: "abbrechen" })).toHaveLength(
        1,
      ),
    );
    await userEvent.click(canvas.getByRole("button", { name: "abbrechen" }));
    await canvas.findByRole("heading", { name: "Gönner" });
    await expect(
      canvas.getByRole("button", { name: "Bilbo Beutlin" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      canvas.getByRole("spinbutton", { name: "Gemeinschaft ohne Gönnerbonus" }),
    ).toHaveValue(4);
    await next();
    await expect(
      await canvas.findByRole("textbox", { name: "Name" }),
    ).toHaveValue("Alaric");
    await expect(
      canvas.getByRole("button", { name: "Männlich auswählen" }),
    ).toHaveAttribute("aria-pressed", "true");

    await next();
    await waitFor(() =>
      expect(requests.find((r) => r.method === "post")?.data).toMatchObject({
        name: "Alaric",
        portrait: {
          dataUrl: expect.stringMatching(/^data:image\/png;base64,/),
        },
        sheet: {
          culture: culture.name,
          calling: calling.name,
          patreon: "Bilbo Beutlin",
          fellowship: 6,
          armor: expect.objectContaining({
            name: "Lederwams",
            protection: "1W",
          }),
          rewards: [`${rewardName} Langschwert`],
          weapons: [
            expect.objectContaining({
              name: "Waffenlos",
              damage: 1,
              sharp: false,
            }),
            expect.objectContaining({
              name: "Schwert",
              damage: 4,
              injury: 16,
              sharp: false,
            }),
            ...[16, 18].map((injury) =>
              expect.objectContaining({
                name: "Langschwert",
                damage: rewardName === "Schwer" ? 6 : 5,
                injury: injury + (rewardName === "Tödlich" ? 2 : 0),
                sharp: rewardName === "Scharf",
              }),
            ),
          ],
        },
      }),
    );
    // Portrait data must remain in IndexedDB, not in a size-limited SDK broadcast.
    await expect(
      obr.broadcast.sendMessage.mock.calls.some(([channel]) =>
        String(channel).endsWith("/character-created"),
      ),
    ).toBe(false);
    const saved = requests.find((r) => r.method === "post")?.data as Character;
    await expect(saved.sheet.currentStats).toEqual({
      endurance: saved.sheet.endurance,
      hope: saved.sheet.hope,
      fatigue: 0,
      shadow: 0,
      shadowScars: 0,
      wounded: false,
      injury: "",
    });
    await waitFor(() =>
      expect(obr.popover.close).toHaveBeenCalledWith("character-create"),
    );
  },
});

export const Complete: Story = {
  ...completeWithWeaponReward("Scharf"),
  name: "Charakter speichern",
};
export const CompleteHeavyWeapon: Story = {
  ...completeWithWeaponReward("Schwer"),
  name: "Schwere Waffenbelohnung",
};
export const CompleteDeadlyWeapon: Story = {
  ...completeWithWeaponReward("Tödlich"),
  name: "Tödliche Waffenbelohnung",
};

export const ExperienceBudgetOnReturn: Story = {
  name: "Erfahrung beim Zurückgehen",
  parameters: {
    docs: {
      description: {
        story:
          "Regressionstest für Issue #2: Verteilt zehn Punkte auf Fertigkeiten und Kampffähigkeiten, geht zweimal von der Ausrüstung zurück und prüft das unveränderte Budget. Erworbene Punkte bleiben rücknehmbar; Steigerungen ohne Budget werden abgewiesen.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = async () => {
      await waitFor(() =>
        expect(
          canvas.getAllByRole("button", {
            name: /^(weiter|Charakter speichern)$/,
          }),
        ).toHaveLength(1),
      );
      await userEvent.click(
        canvas.getByRole("button", { name: /^(weiter|Charakter speichern)$/ }),
      );
    };
    const rating = (name: string, value: number) =>
      within(canvas.getByText(name, { exact: true }).parentElement!).getByRole(
        "radio",
        {
          name:
            value === 0 ? "Empty" : `${value} Star${value === 1 ? "" : "s"}`,
        },
      );
    const chooseRating = async (name: string, value: number) => {
      rating(name, value).focus();
      await userEvent.keyboard("[Space]");
    };
    const expectPoints = async (points: number) => {
      await expect(
        canvas.getByRole("heading", { name: `${points} / 10 Punkte übrig` }),
      ).toBeVisible();
    };
    await selectCulture(canvasElement);
    await next();
    await canvas.findByRole("heading", { name: "Berufungen" });
    await selectCalling(canvasElement);
    await next();
    await canvas.findByRole("heading", { name: "Bisherige Erfahrung" });
    await waitFor(() =>
      expect(
        canvas.getAllByRole("button", {
          name: /^(weiter|Charakter speichern)$/,
        }),
      ).toHaveLength(1),
    );
    const skills = [
      ...culture.skills.strength,
      ...culture.skills.heart,
      ...culture.skills.wits,
    ]
      .filter((skill) => skill.value === 0)
      .slice(0, 3);
    const combat = "Bögen";
    await chooseRating(skills[0].name, 3); // 6 Punkte
    await chooseRating(skills[1].name, 1); // 1 Punkt
    await chooseRating(skills[2].name, 1); // 1 Punkt
    await chooseRating(combat, 1); // 2 Punkte
    await expectPoints(0);
    for (let visit = 0; visit < 2; visit++) {
      await next();
      await canvas.findByRole("heading", { name: "Anfängliche Ausrüstung" });
      await waitFor(() =>
        expect(
          canvas.getAllByRole("button", { name: "abbrechen" }),
        ).toHaveLength(1),
      );
      await userEvent.click(canvas.getByRole("button", { name: "abbrechen" }));
      await canvas.findByRole("heading", { name: "Bisherige Erfahrung" });
      await waitFor(() =>
        expect(
          canvas.getAllByRole("button", {
            name: /^(weiter|Charakter speichern)$/,
          }),
        ).toHaveLength(1),
      );
      await expectPoints(0);
      await expect(rating(skills[0].name, 3)).toBeChecked();
      await expect(rating(combat, 1)).toBeChecked();
      // Ohne Budget dürfen weder Fertigkeiten noch Kampffähigkeiten steigen.
      await chooseRating(skills[0].name, 4);
      await expect(rating(skills[0].name, 3)).toBeChecked();
      await chooseRating(combat, 2);
      await expect(rating(combat, 1)).toBeChecked();
      await expectPoints(0);
      // Erworbene Punkte bleiben rücknehmbar und können neu verteilt werden.
      await chooseRating(skills[0].name, 2);
      await expectPoints(3);
      await expect(
        canvas.getByRole("button", { name: /^(weiter|Charakter speichern)$/ }),
      ).toBeDisabled();
      await chooseRating(skills[0].name, 3);
      await expectPoints(0);
      await chooseRating(combat, 0);
      await expectPoints(2);
      await chooseRating(combat, 1);
      await expectPoints(0);
    }
    await next();
    await canvas.findByRole("heading", { name: "Anfängliche Ausrüstung" });
    await userEvent.click(
      canvas.getByRole("button", { name: "Schwert auswählen" }),
    );
    await next();
    await canvas.findByRole("heading", { name: "Anfangsbelohnung" });
    await userEvent.click(
      canvas.getByRole("button", { name: "Scharf (Weapon)" }),
    );
    await userEvent.click(
      await canvas.findByRole("button", { name: "Schwert" }),
    );
    await next();
    await canvas.findByRole("heading", { name: "Gönner" });
    await userEvent.click(
      canvas.getByRole("button", { name: "Bilbo Beutlin" }),
    );
    await userEvent.type(
      canvas.getByRole("spinbutton", { name: "Gemeinschaft ohne Gönnerbonus" }),
      "4",
    );
    await next();
    await userEvent.type(
      await canvas.findByRole("textbox", { name: "Name" }),
      "Alaric",
    );
    await next();
    await waitFor(() =>
      expect(
        requests.find((request) => request.method === "post")?.data,
      ).toMatchObject({
        sheet: {
          skills: {
            strength: expect.arrayContaining([
              expect.objectContaining({ name: skills[0].name, value: 3 }),
              expect.objectContaining({ name: skills[1].name, value: 1 }),
            ]),
          },
          combatCapabilities: expect.arrayContaining([
            { name: combat, value: 1 },
          ]),
        },
      }),
    );
  },
};

export const CultureCallingSelectionsOnReturn: Story = {
  name: "Auswahl beim Zurückgehen",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const navigate = async (name: string) => {
      await waitFor(() =>
        expect(canvas.getAllByRole("button", { name })).toHaveLength(1),
      );
      await userEvent.click(canvas.getByRole("button", { name }));
    };
    await selectCulture(canvasElement);
    await navigate("weiter");
    await canvas.findByRole("heading", { name: "Berufungen" });
    await selectCalling(canvasElement);
    await navigate("weiter");
    await canvas.findByRole("heading", { name: "Bisherige Erfahrung" });
    const skill = Object.values(culture.skills)
      .flat()
      .find((skill) => skill.value === 0)!;
    within(canvas.getByText(skill.name, { exact: true }).parentElement!)
      .getByRole("radio", { name: "4 Stars" })
      .focus();
    await userEvent.keyboard("[Space]");
    await navigate("weiter");
    await canvas.findByRole("heading", { name: "Anfängliche Ausrüstung" });
    await navigate("abbrechen");
    await canvas.findByRole("heading", { name: "Bisherige Erfahrung" });
    await navigate("abbrechen");
    await canvas.findByRole("heading", { name: "Berufungen" });
    await expect(
      canvas.getByRole("button", { name: `${calling.name} auswählen` }),
    ).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(
      canvas.getByRole("button", { name: `${calling.name} auswählen` }),
    );
    const callingCard = within(
      await within(canvasElement.ownerDocument.body).findByRole("dialog", {
        name: calling.name,
      }),
    );
    await expect(
      callingCard.getByRole("button", { name: new RegExp(calling.name) }),
    ).toBeEnabled();
    for (const name of calling.favoriteSkills.skills.slice(
      0,
      calling.favoriteSkills.limit,
    ))
      await expect(callingCard.getByRole("button", { name })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    await userEvent.click(
      callingCard.getByRole("button", { name: "Abbrechen" }),
    );
    await navigate("abbrechen");
    await canvas.findByRole("heading", { name: "Heldenhafte Kulturen" });
    await expect(
      canvas.getByRole("button", { name: `${culture.name} auswählen` }),
    ).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(
      canvas.getByRole("button", { name: `${culture.name} auswählen` }),
    );
    const cultureCard = within(
      await within(canvasElement.ownerDocument.body).findByRole("dialog", {
        name: culture.name,
      }),
    );
    await expect(cultureCard.getAllByRole("checkbox")[0]).toBeChecked();
    await expect(
      cultureCard.getByRole("radio", { name: "Kraft" }),
    ).toBeChecked();
    await userEvent.click(
      cultureCard.getByRole("button", { name: new RegExp(culture.name) }),
    );
    await navigate("weiter");
    await canvas.findByRole("heading", { name: "Berufungen" });
    await navigate("weiter");
    await canvas.findByRole("heading", { name: "Bisherige Erfahrung" });
    await expect(
      canvas.getByRole("heading", { name: "0 / 10 Punkte übrig" }),
    ).toBeVisible();
    await expect(
      within(
        canvas.getByText(skill.name, { exact: true }).parentElement!,
      ).getByRole("radio", { name: "4 Stars" }),
    ).toBeChecked();
  },
};

export const Schrittwechsel: Story = {
  name: "Schrittwechsel und Scrollbereich",
  globals: { viewport: { value: "mobileCreation", isRotated: false } },
  parameters: {
    viewport: {
      options: {
        mobileCreation: {
          name: "Mobil (390 × 844)",
          styles: { width: "390px", height: "844px" },
          type: "mobile",
        },
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = canvasElement.ownerDocument;
    expect(page.defaultView!.innerWidth).toBe(390);
    await checkStepViewport(canvasElement);
    await selectCulture(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: /^(weiter|Charakter speichern)$/ }),
    );
    const calling = await canvas.findByRole("heading", { name: "Berufungen" });
    await checkStepViewport(canvasElement);
    if (page.defaultView!.innerWidth < 600) {
      await waitFor(() => expect(calling).toHaveFocus());
      expect(page.documentElement.style.overflow).toBe("hidden");
      expect(page.body.style.overflow).toBe("hidden");
      expect(
        Math.abs(calling.getBoundingClientRect().top - 16),
      ).toBeLessThanOrEqual(8);
    }
    await selectCalling(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: /^(weiter|Charakter speichern)$/ }),
    );
    const experience = await canvas.findByRole("heading", {
      name: "Bisherige Erfahrung",
    });
    await checkStepViewport(canvasElement);
    if (page.defaultView!.innerWidth < 600) {
      await waitFor(() => expect(experience).toHaveFocus());
      const region = canvas.getByRole("region", {
        name: "Bisherige Erfahrung: Auswahl",
      });
      expect(region.scrollHeight).toBeGreaterThan(region.clientHeight);
    }
  },
};
