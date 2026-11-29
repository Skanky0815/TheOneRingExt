import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { CharacterDetailField } from "./CharacterDetailField";
import { findSheetDetail } from "../helper/sheetDetails";

const meta = {
  title: "Charakterbogen/Kultur und Gönner",
  component: CharacterDetailField,
  argTypes: {
    kind: {
      control: "select",
      options: ["culture", "calling", "patron", "shadowPath"],
    },
    value: { control: "text" },
  },
  args: { kind: "patron", value: "Bilbo" },
  parameters: {
    docs: {
      description: {
        component:
          "Anklickbare Angaben im Charakterbogen öffnen Illustration und Flufftext. Alte Gönnernamen werden aufgelöst; fehlende Inhalte sicher angezeigt. Die Ansicht verändert keine Charakterdaten.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button");
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    const dialog = await body.findByRole("dialog");
    await waitFor(() => expect(dialog).toBeVisible());
    const detail = findSheetDetail(args.kind, args.value)!;
    await expect(dialog).toHaveAccessibleName(detail.name);
    await expect(
      within(dialog).getByText(detail.description.replace(/\s+/g, " ")),
    ).toBeVisible();
    if (args.kind === "shadowPath") {
      expect(within(dialog).queryByRole("img")).not.toBeInTheDocument();
    } else {
      const img = within(dialog).getByRole("img", {
        name: detail.imageAlt,
      }) as HTMLImageElement;
      await waitFor(() => expect(img.naturalWidth).toBeGreaterThan(0));
    }
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard(" ");
    const reopened = await body.findByRole("dialog");
    await waitFor(() => expect(reopened).toBeVisible());
    await userEvent.click(
      within(reopened).getByRole("button", { name: "Schließen" }),
    );
    await waitFor(() =>
      expect(body.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await expect(trigger).toHaveFocus();
  },
} satisfies Meta<typeof CharacterDetailField>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Schattenpfad: Story = {
  args: { kind: "shadowPath", value: "Versuchung der Macht" },
};
export const UnknownEntry: Story = {
  args: { value: "Alter eigener Gönner" },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button"));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole(
      "dialog",
    );
    await expect(dialog).toHaveAccessibleName("Alter eigener Gönner");
    await expect(within(dialog).getByRole("alert")).toHaveTextContent(
      "keine Beschreibung hinterlegt",
    );
    await userEvent.keyboard("{Escape}");
  },
};
export const EmptyEntry: Story = {
  args: { kind: "culture", value: "" },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button"));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole(
      "dialog",
    );
    await expect(within(dialog).getByRole("alert")).toHaveTextContent(
      "kein Eintrag angegeben",
    );
    await userEvent.keyboard("{Escape}");
  },
};
export const FailedImage: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button"));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole(
      "dialog",
    );
    await waitFor(() => expect(dialog).toBeVisible());
    fireEvent.error(within(dialog).getByRole("img"));
    await expect(
      within(dialog).getByText("Bild nicht verfügbar"),
    ).toBeVisible();
    await expect(
      within(dialog).getByText(findSheetDetail("patron", "Bilbo")!.description),
    ).toBeVisible();
    await userEvent.keyboard("{Escape}");
  },
};
