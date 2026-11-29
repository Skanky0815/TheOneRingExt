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
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Entfernen" })).toBeEnabled(),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Entfernen" }));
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
      canvas.getByRole("button", { name: "Porträt hochladen" }),
    ).toBeEnabled();
  },
};
