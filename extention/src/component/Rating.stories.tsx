import { ControlledValue } from "../storybook/ControlledValue";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent, within } from "storybook/test";
import Rating from "./Rating";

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
    value: {
      control: { type: "range", min: 0, max: 6, step: 1 },
      description: "Aktuell angezeigter Fertigkeitswert.",
    },
    max: { description: "Anzahl der Kästchen; standardmäßig 6." },
    baseValue: {
      control: { type: "range", min: 0, max: 6, step: 1 },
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
  args: { value: 2, max: 6, baseValue: 0, readOnly: false, onChange: fn() },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <ControlledValue
        key={JSON.stringify(args.value)}
        value={args.value}
        onChange={(value) => {
          args.onChange?.(value);
          updateArgs({ value });
        }}
      >
        {(value, onChange) => (
          <Rating {...args} value={value} onChange={onChange} />
        )}
      </ControlledValue>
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
