import {
  sheetArgs,
  sheetArgTypes,
  type SheetStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { useState } from "react";
import { Button, Stack } from "@mui/material";
import CurrentStatsBox from "./CurrentStatsBox";
import { CharacterSheetProvider } from "../context/CharacterSheetContext";
import {
  resetStore,
  requests,
  failStore,
} from "../../storybook/characterStore";
import { character } from "../../storybook/fixtures";
import { withSheet } from "../../storybook/decorators";

const meta = {
  title: "Charakterbogen/CurrentStatsBox",
  parameters: {
    docs: {
      description: {
        component:
          "Bearbeitet aktuelle Ausdauer und Hoffnung, Erschöpfung, Schatten, Schattenmale sowie Verwundung und Verletzung. Aktuelle Ressourcen stehen in großen Rauten, Belastung, Erschöpfung, Schatten und Schattenmale in kleinen Rauten wie im übrigen Charakterbogen. Änderungen werden mit dem Speichern-Button übernommen. Die Ausrüstungsbelastung zählt Griffvarianten einer Waffe nur einmal. Erschöpft wird aus Ausdauer und Gesamtbelastung berechnet; Verzweifelt aus aktueller Hoffnung und dem Gesamt-Schatten. Schattenmale werden separat als darin enthaltener Anteil erfasst und können nur beim Julfest gesenkt werden. Maximalwerte bleiben getrennt von den aktuellen Ressourcen.",
      },
    },
  },
  component: CurrentStatsBox,
  argTypes: sheetArgTypes,
  args: sheetArgs,
  decorators: [withSheet],
} satisfies Meta<SheetStoryArgs<typeof CurrentStatsBox>>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("spinbutton", { name: "Aktuelle Ausdauer" }),
    ).toHaveValue(character.sheet.endurance);
    await expect(
      canvas.getByRole("spinbutton", { name: "Aktuelle Hoffnung" }),
    ).toHaveValue(character.sheet.hope);
  },
};

function ReloadableStats() {
  const [open, setOpen] = useState(true);
  return (
    <Stack spacing={2}>
      <Button onClick={() => setOpen((previous) => !previous)}>
        {open ? "Bogen schließen" : "Bogen öffnen"}
      </Button>
      {open && (
        <CharacterSheetProvider>
          <CurrentStatsBox />
        </CharacterSheetProvider>
      )}
    </Stack>
  );
}
export const EditAndReload: Story = {
  beforeEach: () => resetStore([character]),
  render: () => <ReloadableStats />,
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Speichert Ressourcen, Verwundung und Verletzung über den echten Bogen-Kontext. Nach Schließen und erneutem Laden müssen alle Werte erhalten bleiben.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const values = [
      ["Aktuelle Ausdauer", 7],
      ["Aktuelle Hoffnung", 3],
      ["Erschöpfung", 2],
      ["Schatten (gesamt)", 3],
      ["Davon Schattenmale", 1],
    ] as const;
    await canvas.findByRole("spinbutton", { name: "Aktuelle Ausdauer" });
    for (const [label, value] of values) {
      const input = canvas.getByRole("spinbutton", { name: label });
      await userEvent.clear(input);
      await userEvent.type(input, String(value));
    }
    await userEvent.click(canvas.getByRole("checkbox", { name: "Verwundet" }));
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Verletzung" }),
      "Linker Arm",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Aktuelle Werte speichern" }),
    );
    await expect(
      await canvas.findByText("Aktuelle Werte gespeichert."),
    ).toBeVisible();
    await expect(
      canvas.getByRole("checkbox", { name: "Erschöpft" }),
    ).toBeChecked();
    await expect(
      canvas.getByRole("checkbox", { name: "Verzweifelt" }),
    ).toBeChecked();
    const reads = requests.filter((request) => request.method === "get").length;
    await userEvent.click(
      canvas.getByRole("button", { name: "Bogen schließen" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Bogen öffnen" }));
    await waitFor(() =>
      expect(
        requests.filter((request) => request.method === "get").length,
      ).toBeGreaterThan(reads),
    );
    for (const [label, value] of values)
      await expect(
        await canvas.findByRole("spinbutton", { name: label }),
      ).toHaveValue(value);
    await expect(
      canvas.getByRole("checkbox", { name: "Verwundet" }),
    ).toBeChecked();
    await expect(
      canvas.getByRole("textbox", { name: "Verletzung" }),
    ).toHaveValue("Linker Arm");
    const saved = requests.findLast(
      (request) => request.method === "put",
    )?.data;
    await expect(saved).toMatchObject({
      sheet: {
        endurance: character.sheet.endurance,
        hope: character.sheet.hope,
        currentStats: {
          endurance: 7,
          hope: 3,
          fatigue: 2,
          shadow: 3,
          shadowScars: 1,
          wounded: true,
          injury: "Linker Arm",
        },
      },
    });
  },
};

export const InvalidAndFailedSave: Story = {
  beforeEach: () => resetStore([character]),
  render: () => (
    <CharacterSheetProvider>
      <CurrentStatsBox />
    </CharacterSheetProvider>
  ),
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Weist Werte über dem Maximum ab. Bei einem Speicherfehler bleiben Eingaben erhalten und der Fehler wird angezeigt.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = await canvas.findByRole("spinbutton", {
      name: "Aktuelle Ausdauer",
    });
    await userEvent.clear(input);
    await userEvent.type(input, "26");
    await userEvent.click(
      canvas.getByRole("button", { name: "Aktuelle Werte speichern" }),
    );
    await expect(
      canvas.getByText("Bitte die markierten Werte korrigieren."),
    ).toBeVisible();
    await expect(requests.some((request) => request.method === "put")).toBe(
      false,
    );
    await userEvent.clear(input);
    await userEvent.type(input, "2.5");
    await userEvent.click(
      canvas.getByRole("button", { name: "Aktuelle Werte speichern" }),
    );
    await expect(input).toHaveValue(2.5);
    await expect(requests.some((request) => request.method === "put")).toBe(
      false,
    );
    await userEvent.clear(input);
    await userEvent.type(input, "4");
    failStore(new Error("Speicher ist voll."));
    await userEvent.click(
      canvas.getByRole("button", { name: "Aktuelle Werte speichern" }),
    );
    await expect(await canvas.findByText("Speicher ist voll.")).toBeVisible();
    await expect(input).toHaveValue(4);
    await expect(requests.some((request) => request.method === "put")).toBe(
      false,
    );
  },
};

export const ShadowScarsAndMisery: Story = {
  beforeEach: () =>
    resetStore([
      {
        ...character,
        sheet: {
          ...character.sheet,
          currentStats: {
            ...character.sheet.currentStats,
            hope: 4,
            shadow: 3,
            shadowScars: 2,
          },
        },
      },
    ]),
  render: () => <ReloadableStats />,
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Schattenmale sind bereits im Gesamt-Schatten enthalten: 3 Schatten (davon 2 Male) machen bei Hoffnung 4 nicht verzweifelt. Der Zustand reagiert auf die Schwelle und verschwindet bei Erholung. Normale Schattenreduktion erhält die Male; nur die ausdrückliche Heilung beim Julfest lässt deren Anzahl sinken.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = (label: string) =>
      canvas.getByRole("spinbutton", { name: label });
    const set = async (label: string, value: number) => {
      await userEvent.clear(input(label));
      await userEvent.type(input(label), String(value));
    };
    const save = async () => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Aktuelle Werte speichern" }),
      );
      await expect(
        await canvas.findByText("Aktuelle Werte gespeichert."),
      ).toBeVisible();
    };
    await canvas.findByRole("spinbutton", { name: "Schatten (gesamt)" });
    await expect(
      canvas.getByRole("checkbox", { name: "Verzweifelt" }),
    ).not.toBeChecked();
    await set("Aktuelle Hoffnung", 3);
    await save();
    await expect(
      canvas.getByRole("checkbox", { name: "Verzweifelt" }),
    ).toBeChecked();
    await set("Aktuelle Hoffnung", 4);
    await save();
    await expect(
      canvas.getByRole("checkbox", { name: "Verzweifelt" }),
    ).not.toBeChecked();
    await set("Schatten (gesamt)", 1);
    await userEvent.click(
      canvas.getByRole("button", { name: "Aktuelle Werte speichern" }),
    );
    await expect(
      canvas.getByText(
        "Schattenmale sind Teil des Gesamt-Schattens. Dieser darf nicht kleiner als die Anzahl der Schattenmale sein.",
      ),
    ).toBeVisible();
    await set("Schatten (gesamt)", 2);
    await save();
    await expect(input("Davon Schattenmale")).toHaveValue(2);
    await set("Davon Schattenmale", 1);
    await userEvent.click(
      canvas.getByRole("button", { name: "Aktuelle Werte speichern" }),
    );
    await expect(
      canvas.getByText("Schattenmale können nur beim Julfest geheilt werden."),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("checkbox", {
        name: "Schattenmale beim Julfest heilen",
      }),
    );
    await set("Schatten (gesamt)", 1);
    await save();
    const reads = requests.filter((request) => request.method === "get").length;
    await userEvent.click(
      canvas.getByRole("button", { name: "Bogen schließen" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Bogen öffnen" }));
    await waitFor(() =>
      expect(
        requests.filter((request) => request.method === "get").length,
      ).toBeGreaterThan(reads),
    );
    await expect(input("Schatten (gesamt)")).toHaveValue(1);
    await expect(input("Davon Schattenmale")).toHaveValue(1);
    await expect(
      canvas.getByRole("checkbox", {
        name: "Schattenmale beim Julfest heilen",
      }),
    ).not.toBeChecked();
    await expect(
      canvas.getByRole("checkbox", { name: "Verzweifelt" }),
    ).not.toBeChecked();
  },
};
