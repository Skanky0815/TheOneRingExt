import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { CharacterSheetProvider } from "../context/CharacterSheetContext";
import EquipmentManager from "./EquipmentManager";
import CurrentStatsBox from "../component/CurrentStatsBox";
import WarGearBox from "../component/WarGearBox";
import WitsBox from "../component/WitsBox";
import { character } from "../../storybook/fixtures";
import { resetStore, failStore } from "../../storybook/characterStore";
import {
  ALL_WEAPONS,
  ALL_HELM,
  ALL_SHIELDS,
  ALL_ARMORS,
} from "../../assets/WarGear";
import { applyEquipmentCommand } from "./inventory";

function Example() {
  return (
    <CharacterSheetProvider>
      <EquipmentManager />
      <WarGearBox />
      <WitsBox />
      <CurrentStatsBox />
    </CharacterSheetProvider>
  );
}
const meta = {
  title: "Charakterbogen/Ausrüstung verwalten",
  component: Example,
  parameters: {
    controls: { disable: true },
    docs: {
      story: { inline: false, height: "700px" },
      description: {
        component:
          "Interaktive Inventarverwaltung mit echtem Charakterbogen-Kontext und simuliertem Speicher. Jeder Gegenstand behält seine eigenen Werte. Abgelegte Rüstung/Helm entlasten, mitgeführte Waffen/Schilde weiterhin mitzählen. Keine automatische Abrechnung von Kampfaktionen.",
      },
    },
  },
  beforeEach: () =>
    resetStore([
      {
        ...character,
        sheet: {
          ...character.sheet,
          weapons: [],
          helm: ALL_HELM[0],
          shield: ALL_SHIELDS[0],
        },
      },
    ]),
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Initial: Story = {};

export const Verwaltung: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      body = within(canvasElement.ownerDocument.body);
    const button = await canvas.findByRole("button", {
      name: "Ausrüstung verwalten",
    });
    await userEvent.click(button);
    const dialog = await body.findByRole("dialog");
    await waitFor(() => expect(dialog).toBeVisible());
    const ui = within(dialog);
    await userEvent.selectOptions(
      ui.getByLabelText("Neuer Gegenstand"),
      "Langschwert",
    );
    await userEvent.click(ui.getByRole("button", { name: "Hinzufügen" }));
    await ui.findByText("Ausrüstung gespeichert.");
    await userEvent.click(ui.getByRole("button", { name: "Hinzufügen" }));
    await waitFor(() =>
      expect(ui.getAllByRole("region", { name: /Langschwert/ })).toHaveLength(
        2,
      ),
    );
    let swords = ui.getAllByRole("region", { name: /Langschwert/ });
    await userEvent.click(
      within(swords[0]).getByRole("button", { name: "Zweihändig führen" }),
    );
    await ui.findByText(/Bitte zuerst den Schild ablegen/);
    const shield = within(ui.getByRole("region", { name: /Faustschild/ }));
    await userEvent.click(shield.getByRole("button", { name: "Ablegen" }));
    await waitFor(() =>
      expect(
        shield.queryByRole("button", { name: "Ablegen" }),
      ).not.toBeInTheDocument(),
    );
    swords = ui.getAllByRole("region", { name: /Langschwert/ });
    await userEvent.click(
      within(swords[0]).getByRole("button", { name: "Zweihändig führen" }),
    );
    await waitFor(() =>
      expect(within(swords[0]).getByText("Zweihändig geführt")).toBeVisible(),
    );
    await userEvent.click(
      within(swords[1]).getByRole("button", { name: "Einhändig führen" }),
    );
    await waitFor(() =>
      expect(within(swords[1]).getByText("Einhändig geführt")).toBeVisible(),
    );
    expect(within(swords[0]).getByText("Mitgeführt")).toBeVisible();
    const helm = within(ui.getByRole("region", { name: /^Helm/ }));
    await userEvent.click(helm.getByRole("button", { name: "Ablegen" }));
    await waitFor(() =>
      expect(helm.getByRole("button", { name: "Anlegen" })).toBeEnabled(),
    );
    await userEvent.click(helm.getByRole("button", { name: "Zurücklassen" }));
    await waitFor(() => expect(helm.getByText("Zurückgelassen")).toBeVisible());
    await userEvent.click(helm.getByRole("button", { name: "Aufnehmen" }));
    await waitFor(() => expect(helm.getByText("Mitgeführt")).toBeVisible());
    await userEvent.click(ui.getByRole("button", { name: "Schließen" }));
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await userEvent.click(button);
    const reopened = within(await body.findByRole("dialog"));
    expect(
      await reopened.findByRole("region", { name: /^Helm/ }),
    ).toHaveTextContent("Mitgeführt");
  },
};
export const Speicherfehler: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      body = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      await canvas.findByRole("button", { name: "Ausrüstung verwalten" }),
    );
    const dialog = await body.findByRole("dialog");
    await waitFor(() => expect(dialog).toBeVisible());
    const ui = within(dialog);
    failStore(new Error("Speichern fehlgeschlagen."));
    await userEvent.click(ui.getByRole("button", { name: "Hinzufügen" }));
    expect(await ui.findByText("Speichern fehlgeschlagen.")).toBeVisible();
    expect(ui.queryByRole("region", { name: /Dolch/ })).not.toBeInTheDocument();
    expect(ui.queryByText("Ausrüstung gespeichert.")).not.toBeInTheDocument();
  },
};
export const AlleWaffenErreichbar: Story = {
  beforeEach: () => {
    let sheet: typeof character.sheet = { ...character.sheet, weapons: [] };
    for (let i = 0; i < 6; i++)
      sheet = applyEquipmentCommand(sheet, {
        type: "add",
        id: `sword-${i}`,
        kind: "Weapon",
        name: "Schwert",
      });
    resetStore([{ ...character, sheet }]);
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getAllByRole("button", { name: "Schwert" })).toHaveLength(
        6,
      ),
    );
  },
};

export const HobbitAltbestand: Story = {
  name: "Hobbit: unzulässigen Altbestand erhalten",
  beforeEach: () =>
    resetStore([
      {
        ...character,
        sheet: {
          ...character.sheet,
          culture: "Hobbits aus dem Auenland",
          weapons: [
            {
              ...ALL_WEAPONS.find((item) => item.name === "Schwert")!,
              injury: 16,
            },
          ],
          shield: ALL_SHIELDS[2],
        },
      },
    ]),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      body = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      await canvas.findByRole("button", { name: "Ausrüstung verwalten" }),
    );
    const element = await body.findByRole("dialog");
    await waitFor(() => expect(element).toBeVisible());
    const dialog = within(element);
    expect(
      dialog.queryByRole("option", { name: "Schwert" }),
    ).not.toBeInTheDocument();
    expect(
      dialog.getByRole("option", { name: "Kurzschwert" }),
    ).not.toBeDisabled();
    const sword = within(
      dialog.getByRole("region", { name: /Schwert – Gegenstand/ }),
    );
    expect(
      sword.getByRole("button", { name: "Einhändig führen" }),
    ).toBeDisabled();
    expect(sword.getByRole("button", { name: "Zurücklassen" })).toBeEnabled();
    const shield = within(
      dialog.getByRole("region", { name: /Großes Schild – Gegenstand/ }),
    );
    await userEvent.click(shield.getByRole("button", { name: "Ablegen" }));
    await waitFor(() =>
      expect(shield.getByRole("button", { name: "Anlegen" })).toBeDisabled(),
    );
    expect(shield.getByText("Mitgeführt")).toBeVisible();
    await userEvent.selectOptions(
      dialog.getByLabelText("Neuer Gegenstand"),
      "Kurzschwert",
    );
    await userEvent.click(dialog.getByRole("button", { name: "Hinzufügen" }));
    expect(
      await dialog.findByRole("region", { name: /Kurzschwert – Gegenstand/ }),
    ).toBeVisible();
  },
};

export const LebensstandardSperrtAnlegen: Story = {
  beforeEach: () =>
    resetStore([
      {
        ...character,
        sheet: {
          ...character.sheet,
          culture: "Elben aus Lindon",
          weapons: [],
          armor: ALL_ARMORS[2],
          shield: null,
          helm: null,
        },
      },
    ]),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: "Ausrüstung verwalten" }),
    );
    const dialog = await within(canvasElement.ownerDocument.body).findByRole(
      "dialog",
    );
    await waitFor(() => expect(dialog).toBeVisible());
    const ui = within(dialog);
    await userEvent.selectOptions(ui.getByLabelText("Ausrüstungsart"), "Armor");
    await expect(
      ui.queryByRole("option", { name: "Kettenhemd" }),
    ).not.toBeInTheDocument();
    await expect(
      ui.queryByRole("option", { name: "Kettenrüstung" }),
    ).not.toBeInTheDocument();
    const item = within(ui.getByRole("region", { name: /Kettenhemd/ }));
    await expect(item.getByText(/mindestens den Lebensstandard/)).toBeVisible();
    await userEvent.click(item.getByRole("button", { name: "Ablegen" }));
    await waitFor(() =>
      expect(item.getByRole("button", { name: "Anlegen" })).toBeDisabled(),
    );
    await userEvent.click(item.getByRole("button", { name: "Zurücklassen" }));
    await waitFor(() =>
      expect(item.getByRole("button", { name: "Aufnehmen" })).toBeEnabled(),
    );
  },
};
