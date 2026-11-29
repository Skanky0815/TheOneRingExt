import { ControlledValue } from "../../storybook/ControlledValue";
import { useArgs } from "storybook/preview-api";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within, fn } from "storybook/test";
import Attribute from "./Attribute";
const meta = {
  title: "Charakterbogen/Attribute",
  parameters: {
    docs: {
      description: {
        component:
          "Gemeinsame Darstellung eines Attributs mit seinem Wert, dem angezeigten Schwellenwert und einem abgeleiteten Wert. Der Schwellenwert wird in der Komponente als `20 - value` berechnet. Änderungen am Attribut werden über `onValueChange` weitergegeben.",
      },
    },
  },
  argTypes: {
    title: { description: "Angezeigter Attributname." },
    value: {
      description: "Attributwert; bestimmt auch den angezeigten Schwellenwert.",
    },
    derivedValue: { description: "Bereits berechneter abgeleiteter Wert." },
    derivedValueLabel: { description: "Beschriftung des abgeleiteten Werts." },
    onValueChange: {
      description: "Gibt eine Änderung des Attributwerts weiter.",
    },
  },

  component: Attribute,
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <ControlledValue
        key={JSON.stringify(args.value)}
        value={args.value}
        onChange={(value) => {
          args.onValueChange?.(value);
          updateArgs({ value });
        }}
      >
        {(value, onChange) => (
          <Attribute {...args} value={value} onValueChange={onChange} />
        )}
      </ControlledValue>
    );
  },
  args: {
    title: "Kraft",
    value: 5,
    derivedValue: 25,
    derivedValueLabel: "Ausdauer",
    onValueChange: fn(),
  },
} satisfies Meta<typeof Attribute>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Kraft" })).toBeVisible();
  },
};
