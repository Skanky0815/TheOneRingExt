import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import CharacterCreation from "./CharacterCreation";
import { withCreation } from "../storybook/decorators";
import { selectCulture, selectCalling } from "../storybook/interactions";
import { culture, calling } from "../storybook/fixtures";
import { requests } from "../storybook/client";
import obr from "../storybook/obr";
const meta = {
  title: "Abläufe/Charaktererstellung",
  parameters: {
    docs: {
      description: {
        component:
          "Zusammenhängender Ablauf von der Kultur- und Berufungswahl über Erfahrung und Ausrüstung bis zum Namen und Speichern. „Initial“ eignet sich zum manuellen Ausprobieren; „Complete“ führt den vorhandenen Ablauf automatisch aus. Der echte Erstellungskontext wird verwendet, gespeichert wird ausschließlich im lokalen API-Mock. Noch leere Spielschritte bleiben als solche sichtbar.",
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
  parameters: {
    docs: {
      description: {
        story:
          "Startet ohne Auswahl. Zum Ausprobieren zunächst bei einer Kultur Attribute, Kampffähigkeiten und Merkmale festlegen und dann die Kulturkarte anklicken.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("button", { name: "weiter" }),
    ).toBeDisabled();
  },
};
export const Complete: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Der Interaktionstest übernimmt Kultur und Berufung, verteilt Erfahrung, durchläuft die weiteren Schritte und speichert den Namen Alaric im lokalen API-Mock. Er prüft anschließend das Schließen des simulierten Popovers.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = async () => {
      await waitFor(() =>
        expect(canvas.getAllByRole("button", { name: "weiter" })).toHaveLength(
          1,
        ),
      );
      await userEvent.click(canvas.getByRole("button", { name: "weiter" }));
    };
    await selectCulture(canvasElement);
    await next();
    await canvas.findByRole("heading", { name: "Berufungen" });
    await selectCalling(canvasElement);
    await next();
    await canvas.findByRole("heading", { name: "Bisherige Erfahrung" });
    await waitFor(() =>
      expect(canvas.getAllByRole("button", { name: "weiter" })).toHaveLength(1),
    );
    await expect(canvas.getByRole("button", { name: "weiter" })).toBeDisabled();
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
    await next();
    await canvas.findByRole("heading", { name: "Anfangsbelohnung" });
    await next();
    await canvas.findByRole("heading", { name: "Gönner" });
    await next();
    await userEvent.type(
      await canvas.findByRole("textbox", { name: "Name" }),
      "Alaric",
    );
    await next();
    await waitFor(() =>
      expect(requests.find((r) => r.method === "post")?.data).toMatchObject({
        name: "Alaric",
        sheet: { culture: culture.name, calling: calling.name },
      }),
    );
    await waitFor(() =>
      expect(obr.popover.close).toHaveBeenCalledWith("character-create"),
    );
  },
};
