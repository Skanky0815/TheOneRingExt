import {
  creationArgs,
  creationArgTypes,
  type CreationStoryArgs,
} from "../../storybook/decorators";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, spyOn, within, userEvent, waitFor } from "storybook/test";
import { PersonalityStep } from "./PersonalityStep";
import { withPreparedCreation } from "../../storybook/decorators";
import { portraitFile } from "../../storybook/portraitFixture";
import { culture, calling } from "../../storybook/fixtures";
import { PORTRAIT_LIBRARY } from "../../portraits/library";
const meta = {
  title: "Charaktererstellung/Schritte/Persönlichkeit",
  id: "charaktererstellung-schritte-personalitystep",
  parameters: {
    docs: {
      description: {
        component:
          "Letzter Schritt mit Namen und optionalem Porträt: Responsive Karten mit rundem MUI-Avatar, Titel und Kultur/Berufung als Untertitel. Männlich und Weiblich zeigen die passenden Bildvorschläge; Upload öffnet direkt die Dateiauswahl. Das Porträt kann auch als Token in Owlbear Rodeo verwendet werden. Die aktive Karte trägt den üblichen Auswahlrahmen und Badge. Fehler oder Abbrechen behalten das vorhandene Bild bei.",
      },
    },
  },
  argTypes: {
    ...creationArgTypes,
    onNext: {
      description: "Schließt die Charaktererstellung mit dem Speichern ab.",
    },
    onBack: {
      description: "Kehrt zum Gönner-Schritt zurück.",
    },
  },

  component: PersonalityStep,
  decorators: [withPreparedCreation],
  args: { ...creationArgs, onNext: fn(), onBack: fn() },
} satisfies Meta<CreationStoryArgs<typeof PersonalityStep>>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  name: "Interaktiv",
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const name = canvas.getByRole("textbox", { name: "Name" });
    await expect(
      canvas.getByRole("heading", { name: "Persönlichkeit" }),
    ).toBeVisible();
    await userEvent.clear(name);
    await expect(
      canvas.getByRole("button", { name: "Charakter speichern" }),
    ).toBeDisabled();
    await userEvent.type(name, "Alaric");
    expect(args.onNext).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    expect(args.onNext).not.toHaveBeenCalled();
    expect(
      canvas.getByRole("button", { name: "Männlich auswählen" }),
    ).toBeVisible();
    if (window.innerWidth < 900)
      expect(
        parseFloat(window.getComputedStyle(name).fontSize),
      ).toBeGreaterThanOrEqual(16);

    await expect(
      canvas.getByRole("button", { name: "Charakter speichern" }),
    ).toBeEnabled();
    for (const gender of ["männlich", "weiblich"]) {
      const label = gender === "männlich" ? "Männlich" : "Weiblich";
      const portrait = PORTRAIT_LIBRARY.find(
        (item) =>
          item.culture === culture.name &&
          item.calling === calling.name &&
          item.gender === gender,
      )!;
      expect(canvas.getByRole("img", { name: label })).toHaveAttribute(
        "src",
        portrait.image,
      );
      await userEvent.click(
        canvas.getByRole("button", { name: `${label} auswählen` }),
      );
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: `${label} auswählen` }),
        ).toHaveAttribute("aria-pressed", "true"),
      );
      expect(canvas.getAllByText("Ausgewählt")).toHaveLength(1);
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: `${label} auswählen` }),
        ).toBeEnabled(),
      );
    }
    const female = canvas.getByRole("button", { name: "Weiblich auswählen" });
    const input = canvas.getByLabelText(
      /Porträt für .+ hochladen/,
    ) as HTMLInputElement;
    const picker = spyOn(input, "click").mockImplementation(() => {});
    try {
      await userEvent.click(
        canvas.getByRole("button", { name: "Upload auswählen" }),
      );
      expect(picker).toHaveBeenCalledTimes(1);
      expect(female).toHaveAttribute("aria-pressed", "true");
    } finally {
      picker.mockRestore();
    }
    await userEvent.upload(
      input,
      new File(["kaputt"], "kaputt.png", { type: "image/png" }),
    );
    expect(await canvas.findByRole("alert")).toHaveTextContent("Bildinhalt");
    expect(female).toHaveAttribute("aria-pressed", "true");
    await waitFor(() => expect(input).toBeEnabled());
    await userEvent.upload(input, await portraitFile());
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Upload auswählen" }),
      ).toHaveAttribute("aria-pressed", "true"),
    );
    expect(female).toHaveAttribute("aria-pressed", "false");
    expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
    expect(canvas.getByRole("img", { name: "Upload" })).toHaveAttribute(
      "src",
      expect.stringMatching(/^data:image\/png;base64,/),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Porträt entfernen" }),
    );
    await waitFor(() =>
      expect(canvas.queryByText("Ausgewählt")).not.toBeInTheDocument(),
    );
    expect(
      canvas.getByRole("button", { name: "Charakter speichern" }),
    ).toBeEnabled();
    await userEvent.click(
      canvas.getByRole("button", { name: "Charakter speichern" }),
    );
    await expect(args.onNext).toHaveBeenCalledTimes(1);
  },
};
