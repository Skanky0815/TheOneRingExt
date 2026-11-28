import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import Rating, { FilledBox, EmptyBox, LockedBox } from "./Rating";

const meta = {
  title: "Komponenten/Rating",
  parameters: {
    docs: {
      description: {
        component:
          "Zeigt Fertigkeitswerte als Kästchen an. Die Komponente unterstützt bearbeitbare Werte, eine reine Anzeige und gesperrte Basiswerte. Mit `baseValue` bleiben bereits vorhandene Punkte erhalten; neu verteilte Punkte können wieder zurückgenommen werden.",
      },
    },
  },
  argTypes: {
    value: { description: "Aktuell angezeigter Fertigkeitswert." },
    max: { description: "Anzahl der Kästchen; standardmäßig 6." },
    baseValue: {
      description: "Gesperrter Startwert bei bearbeitbaren Ratings.",
    },
    readOnly: {
      description: "Zeigt den Wert ohne Bearbeitungsmöglichkeit an.",
    },
    onChange: { description: "Wird mit dem neu ausgewählten Wert aufgerufen." },
    onChangeActive: {
      description:
        "Meldet den Wert unter dem Mauszeiger, etwa für eine Kostenvorschau.",
    },
  },

  component: Rating,
  args: { value: 2, onChange: fn() },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <Rating
        {...args}
        value={value}
        onChange={(value) => {
          args.onChange?.(value);
          setValue(value);
        }}
      />
    );
  },
} satisfies Meta<typeof Rating>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Editable: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Bearbeitbarer Wert. Der Test wählt per Tastatur den Wert 4 und prüft den Änderungs-Callback.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const radio = within(canvasElement).getByRole("radio", { name: "4 Stars" });
    radio.focus();
    await userEvent.keyboard("[Space]");
    await expect(args.onChange).toHaveBeenCalledWith(4);
    await expect(radio).toBeChecked();
  },
};
export const ReadOnly: Story = {
  parameters: {
    docs: {
      description: { story: "Reine Anzeige ohne auswählbare Eingaben." },
    },
  },
  args: { readOnly: true },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).queryByRole("radio"),
    ).not.toBeInTheDocument();
  },
};
export const LockedBase: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Zwei Basiswerte sind gesperrt; der dritte Punkt ist zusätzlich vergeben.",
      },
    },
  },
  args: { value: 3, baseValue: 2 },
};
export const Empty: Story = {
  parameters: {
    docs: {
      description: { story: "Fertigkeitswert 0: alle Kästchen sind leer." },
    },
  },
  args: { value: 0 },
};
export const Maximum: Story = {
  parameters: {
    docs: { description: { story: "Alle sechs Kästchen sind gefüllt." } },
  },
  args: { value: 6 },
};
export const FilledSymbol: Story = {
  parameters: {
    docs: { description: { story: "Einzelnes gefülltes Kästchen." } },
  },
  render: () => <FilledBox />,
};
export const EmptySymbol: Story = {
  parameters: {
    docs: { description: { story: "Einzelnes leeres Kästchen." } },
  },
  render: () => <EmptyBox />,
};
export const LockedSymbol: Story = {
  parameters: {
    docs: {
      description: {
        story: "Einzelnes ausgegrautes Kästchen für gesperrte Basiswerte.",
      },
    },
  },
  render: () => <LockedBox />,
};
