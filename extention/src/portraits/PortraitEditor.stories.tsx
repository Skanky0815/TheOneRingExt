import { ControlledValue } from "../storybook/ControlledValue";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, spyOn, userEvent, within, waitFor } from "storybook/test";
import { useState } from "react";
import { useArgs } from "storybook/preview-api";
import { PortraitEditor } from "./PortraitEditor";
import type { Portrait } from "./portrait";
import { PortraitLibrary, PORTRAITS_PER_PAGE } from "./PortraitLibrary";
import { StandaloneContext } from "../context/StandaloneContext";
import { PORTRAIT_LIBRARY } from "./library";
import { portraitFile } from "../storybook/portraitFixture";
const meta = {
  title: "Helden/Porträt",
  component: PortraitEditor,
  args: {
    name: "Alaric",
    portrait: null,
    culture: "Waldläufer des Nordens",
    calling: "Bote",
    disabled: false,
    compact: false,
    onChange: () => {},
  },
  argTypes: {
    name: { control: "text" },
    portrait: { control: "object" },
    culture: {
      control: "select",
      options: [...new Set(PORTRAIT_LIBRARY.map((item) => item.culture))],
    },
    calling: {
      control: "select",
      options: [...new Set(PORTRAIT_LIBRARY.map((item) => item.calling))],
    },
    disabled: { control: "boolean" },
    compact: { control: "boolean" },
    choices: { control: false, table: { disable: true } },
    selectedChoice: { control: false, table: { disable: true } },
    onChange: { control: false },
    onBusyChange: { control: false },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <ControlledValue
        key={JSON.stringify(args.portrait)}
        value={args.portrait ?? null}
        onChange={(portrait) => {
          args.onChange?.(portrait);
          updateArgs({ portrait });
        }}
      >
        {(portrait, onChange) => (
          <PortraitEditor {...args} portrait={portrait} onChange={onChange} />
        )}
      </ControlledValue>
    );
  },
} satisfies Meta<typeof PortraitEditor>;
export default meta;
type Story = StoryObj<typeof meta>;
export const HochladenErsetzenEntfernen: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      input = canvas.getByLabelText("Porträt für Alaric hochladen");
    await userEvent.upload(input, await portraitFile());
    const image = await canvas.findByRole("img", {
      name: "Porträt von Alaric",
    });
    await waitFor(() => expect(input).toBeEnabled());
    const first = image.getAttribute("src");
    await userEvent.upload(input, await portraitFile("#aa2244"));
    await waitFor(() => expect(image.getAttribute("src")).not.toBe(first));
    await waitFor(() => expect(input).toBeEnabled());
    await userEvent.click(
      canvas.getByRole("button", { name: "Porträtaktionen für Alaric öffnen" }),
    );
    await userEvent.click(
      await within(canvasElement.ownerDocument.body).findByRole("menuitem", {
        name: "Löschen",
      }),
    );
    await waitFor(() =>
      expect(canvas.queryByRole("img")).not.toBeInTheDocument(),
    );
  },
};
export const FehlerBleibtSichtbar: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.upload(
      canvas.getByLabelText("Porträt für Alaric hochladen"),
      new File(["kein Bild"], "defekt.png", { type: "image/png" }),
    );
    expect(await canvas.findByRole("alert")).toHaveTextContent("Bildinhalt");
    expect(
      canvas.getByRole("button", { name: "Porträtaktionen für Alaric öffnen" }),
    ).toBeEnabled();
  },
};

function ReopenedEditor() {
  const [portrait, setPortrait] = useState<Portrait | null>(null);
  const [generation, setGeneration] = useState(0);
  return (
    <>
      <PortraitEditor
        key={generation}
        portrait={portrait}
        name="Alaric"
        onChange={setPortrait}
      />
      <button onClick={() => setGeneration((value) => value + 1)}>
        Editor neu öffnen
      </button>
    </>
  );
}

export const VerknuepfungBleibtNachWiederoeffnen: Story = {
  parameters: { controls: { disable: true } },
  render: () => <ReopenedEditor />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const { roundPortrait, portraitBlob } = await import("./portrait");
    const { spyOn } = await import("storybook/test");
    const { default: obr } = await import("../storybook/obr");
    const portrait = await roundPortrait(await portraitFile());
    const originalFetch = window.fetch;
    const fetchMock = spyOn(window, "fetch").mockImplementation(
      (input, init) =>
        String(input) === "https://example.test/linked.png"
          ? Promise.resolve(new Response(portraitBlob(portrait)))
          : originalFetch(input, init),
    );
    obr.assets.downloadImages.mockResolvedValue([
      {
        name: "Porträt",
        image: {
          url: "https://example.test/linked.png",
          mime: "image/png",
          width: 256,
          height: 256,
        },
      },
    ]);
    const openMenu = async () => {
      await userEvent.click(
        canvas.getByRole("button", {
          name: "Porträtaktionen für Alaric öffnen",
        }),
      );
      const element = await page.findByRole("menu");
      await waitFor(() => expect(element).toBeVisible());
      return within(element);
    };
    try {
      let menu = await openMenu();
      expect(
        await menu.findByRole("menuitem", { name: "Hochladen" }),
      ).toBeVisible();
      await userEvent.keyboard("{Escape}");
      await waitFor(() =>
        expect(
          canvas.getByRole("button", {
            name: "Porträtaktionen für Alaric öffnen",
          }),
        ).toHaveFocus(),
      );
      await userEvent.upload(
        canvas.getByLabelText("Porträt für Alaric hochladen"),
        await portraitFile(),
      );
      await waitFor(() =>
        expect(
          canvas.getByRole("button", {
            name: "Porträtaktionen für Alaric öffnen",
          }),
        ).toBeEnabled(),
      );
      menu = await openMenu();
      await userEvent.click(
        await menu.findByRole("menuitem", { name: "Tokenbild auswählen" }),
      );
      await canvas.findByText(/Tokenbild verknüpft/);
      await userEvent.click(
        canvas.getByRole("button", { name: "Editor neu öffnen" }),
      );
      menu = await openMenu();
      await menu.findByRole("menuitem", { name: "Ersetzen" });
      expect(
        menu.getAllByRole("menuitem").map((item) => item.textContent),
      ).toEqual(["Porträt auswählen", "Ersetzen", "Löschen"]);
      await userEvent.keyboard("{Escape}");
      // Replacing with a different portrait must expose setup again, without reusing the old link.
      await userEvent.upload(
        canvas.getByLabelText("Porträt für Alaric hochladen"),
        await portraitFile("#221144"),
      );
      await waitFor(() =>
        expect(
          canvas.getByRole("button", {
            name: "Porträtaktionen für Alaric öffnen",
          }),
        ).toBeEnabled(),
      );
      menu = await openMenu();
      expect(
        await menu.findByRole("menuitem", { name: "Tokenbild auswählen" }),
      ).toBeVisible();
      expect(
        menu.getByRole("menuitem", { name: "In Owlbear speichern" }),
      ).toBeVisible();
      await userEvent.keyboard("{Escape}");
    } finally {
      fetchMock.mockRestore();
    }
  },
};

function LibraryEditor() {
  const [portrait, setPortrait] = useState<Portrait | null>(null);
  return (
    <StandaloneContext.Provider value={true}>
      <PortraitEditor
        name="Alaric"
        portrait={portrait}
        onChange={setPortrait}
        culture="Waldläufer des Nordens"
        calling="Bote"
      />
    </StandaloneContext.Provider>
  );
}
async function openLibrary(canvasElement: HTMLElement) {
  const canvas = within(canvasElement),
    page = within(canvasElement.ownerDocument.body);
  await userEvent.click(
    canvas.getByRole("button", { name: "Porträtaktionen für Alaric öffnen" }),
  );
  await userEvent.click(
    await page.findByRole("menuitem", { name: "Porträt auswählen" }),
  );
  return within(await page.findByRole("dialog"));
}
export const BibliothekFilternUndBlaettern: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <PortraitLibrary
      busy={false}
      error={null}
      onClose={() => {}}
      onApply={() => {}}
    />
  ),
  play: async ({ canvasElement }) => {
    const dialog = within(
      await within(canvasElement.ownerDocument.body).findByRole("dialog"),
    );
    const images = dialog.getAllByRole("img") as HTMLImageElement[];
    expect(images).toHaveLength(PORTRAITS_PER_PAGE);
    await waitFor(() =>
      images.forEach((image) => {
        expect(image.complete).toBe(true);
        expect(image.naturalWidth).toBe(512);
        expect(image.naturalHeight).toBe(512);
      }),
    );
    expect(dialog.getByRole("button", { name: "Übernehmen" })).toBeDisabled();
    expect(dialog.getByText("1–12 von 144 Porträts")).toBeVisible();
    await userEvent.click(dialog.getByRole("button", { name: /^Seite 2$/ }));
    expect(dialog.getByText("13–24 von 144 Porträts")).toBeVisible();
    expect(
      dialog.queryByRole("button", { name: "Erfahrene Anführerin auswählen" }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      dialog.getByRole("button", {
        name: `${PORTRAIT_LIBRARY[PORTRAITS_PER_PAGE].name} auswählen`,
      }),
    );
    expect(dialog.getByRole("button", { name: "Übernehmen" })).toBeEnabled();
    await userEvent.click(dialog.getByRole("combobox", { name: "Kultur" }));
    await userEvent.click(
      await within(canvasElement.ownerDocument.body).findByRole("option", {
        name: "Hobbits aus dem Auenland",
      }),
    );
    expect(dialog.getByText("1–12 von 12 Porträts")).toBeVisible();
    expect(dialog.getByRole("button", { name: "Übernehmen" })).toBeDisabled();
    await userEvent.click(dialog.getByRole("combobox", { name: "Kultur" }));
    await userEvent.click(
      await within(canvasElement.ownerDocument.body).findByRole("option", {
        name: "Alle Kulturen",
      }),
    );
    expect(dialog.getByText("1–12 von 144 Porträts")).toBeVisible();
  },
};
export const BibliothekAuswahlErsetzenUndEntfernen: Story = {
  parameters: { controls: { disable: true } },
  render: () => <LibraryEditor />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      page = within(canvasElement.ownerDocument.body);
    const dialog = await openLibrary(canvasElement);
    expect(dialog.getByRole("combobox", { name: "Kultur" })).toHaveTextContent(
      "Waldläufer des Nordens",
    );
    expect(
      dialog.getByRole("combobox", { name: "Berufung" }),
    ).toHaveTextContent("Bote");
    expect(
      dialog.queryByRole("button", { name: "Erfahrene Anführerin auswählen" }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      dialog.getByRole("button", { name: "Kundige Botin auswählen" }),
    );
    await waitFor(() => expect(dialog.getByText("Ausgewählt")).toBeVisible());
    expect(canvas.queryByRole("img")).not.toBeInTheDocument();
    await userEvent.click(dialog.getByRole("button", { name: "Übernehmen" }));
    await waitFor(() =>
      expect(page.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    const image = canvas.getByRole("img", { name: "Porträt von Alaric" });
    expect(image).toHaveAttribute(
      "src",
      expect.stringMatching(/^data:image\/png;base64,/),
    );
    const previous = image.getAttribute("src");
    const second = await openLibrary(canvasElement);
    await userEvent.click(
      second.getByRole("button", { name: "Unermüdlicher Bote auswählen" }),
    );
    await userEvent.click(second.getByRole("button", { name: "Übernehmen" }));
    await waitFor(() => expect(image.getAttribute("src")).not.toBe(previous));
    await userEvent.upload(
      canvas.getByLabelText("Porträt für Alaric hochladen"),
      await portraitFile(),
    );
    await waitFor(() =>
      expect(
        canvas.getByLabelText("Porträt für Alaric hochladen"),
      ).toBeEnabled(),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Porträtaktionen für Alaric öffnen" }),
    );
    await userEvent.click(
      await page.findByRole("menuitem", { name: "Löschen" }),
    );
    await waitFor(() =>
      expect(canvas.queryByRole("img")).not.toBeInTheDocument(),
    );
  },
};
export const FilterUndAbbrechenBewahrenPortraet: Story = {
  parameters: { controls: { disable: true } },
  render: () => <LibraryEditor />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      page = within(canvasElement.ownerDocument.body);
    await userEvent.upload(
      canvas.getByLabelText("Porträt für Alaric hochladen"),
      await portraitFile(),
    );
    await waitFor(() =>
      expect(
        canvas.getByLabelText("Porträt für Alaric hochladen"),
      ).toBeEnabled(),
    );
    const image = canvas.getByRole("img", { name: "Porträt von Alaric" });
    const previous = image.getAttribute("src");
    const dialog = await openLibrary(canvasElement);
    await userEvent.click(
      dialog.getByRole("button", { name: "Kundige Botin auswählen" }),
    );
    await userEvent.click(dialog.getByRole("combobox", { name: "Geschlecht" }));
    await userEvent.click(
      await page.findByRole("option", { name: /^divers$/ }),
    );
    expect(dialog.getByRole("alert")).toHaveTextContent("noch kein Porträt");
    expect(dialog.getByRole("button", { name: "Übernehmen" })).toBeDisabled();
    await userEvent.click(dialog.getByRole("button", { name: "Abbrechen" }));
    await waitFor(() =>
      expect(page.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(image).toHaveAttribute("src", previous);
    const reopened = await openLibrary(canvasElement);
    expect(
      reopened.getByRole("combobox", { name: "Geschlecht" }),
    ).toHaveTextContent("Alle Geschlechter");
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(page.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(image).toHaveAttribute("src", previous);
  },
};
export const BibliothekLadefehler: Story = {
  parameters: { controls: { disable: true } },
  render: () => <LibraryEditor />,
  play: async ({ canvasElement }) => {
    const originalFetch = window.fetch;
    const mock = spyOn(window, "fetch").mockImplementation((input, init) =>
      String(input) ===
      PORTRAIT_LIBRARY.find(
        (portrait) => portrait.id === "ranger-messenger-female",
      )!.image
        ? Promise.resolve(new Response(null, { status: 404 }))
        : originalFetch(input, init),
    );
    try {
      const dialog = await openLibrary(canvasElement);
      await userEvent.click(
        dialog.getByRole("button", { name: "Kundige Botin auswählen" }),
      );
      await userEvent.click(dialog.getByRole("button", { name: "Übernehmen" }));
      expect(await dialog.findByRole("alert")).toHaveTextContent(
        "nicht geladen",
      );
      expect(within(canvasElement).queryByRole("img")).not.toBeInTheDocument();
      await waitFor(() =>
        expect(
          dialog.getByRole("button", { name: "Übernehmen" }),
        ).toBeEnabled(),
      );
    } finally {
      mock.mockRestore();
    }
  },
};
