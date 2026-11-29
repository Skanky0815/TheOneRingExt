import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "storybook/test";
import { useState } from "react";
import { PortraitEditor } from "./PortraitEditor";
import type { Portrait } from "./portrait";
import { portraitFile } from "../storybook/portraitFixture";
function Editor() {
  const [portrait, setPortrait] = useState<Portrait | null>(null);
  return (
    <PortraitEditor portrait={portrait} name="Alaric" onChange={setPortrait} />
  );
}
const meta = { title: "Helden/Porträt", component: Editor } satisfies Meta<
  typeof Editor
>;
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
      ).toEqual(["Ersetzen", "Löschen"]);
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
