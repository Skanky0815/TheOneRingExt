import { ControlledValue } from "../../storybook/ControlledValue";
import { useArgs } from "storybook/preview-api";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within, fn, userEvent } from "storybook/test";
import ValueInput from "./ValueInput";
const meta = {
  title: "Charakterbogen/ValueInput",
  parameters: {
    docs: {
      description: {
        component:
          "Numerisches Feld in einer Raute mit konfigurierbarer Größe und Beschriftungsposition. Über `onValueChange` werden Eingaben weitergegeben. Mit `onAction` wird die Beschriftung zu einer Schaltfläche, die den aktuellen Wert übergibt.",
      },
    },
  },
  argTypes: {
    label: { description: "Optionale Beschriftung der Raute." },
    value: { description: "Angezeigter Zahlenwert." },
    size: {
      control: "inline-radio",
      options: ["normal", "large"],
      description: "Normale oder große Raute.",
    },
    labelPosition: {
      control: "select",
      options: ["top", "bottom-left", "bottom", "top-right", "bottom-right"],
      description: "Position der Beschriftung relativ zur Raute.",
    },
    disabled: { description: "Sperrt das Zahlenfeld." },
    onAction: {
      description:
        "Macht die Beschriftung anklickbar und erhält den aktuellen Wert.",
    },
    onValueChange: { description: "Erhält den eingegebenen Zahlenwert." },
  },

  component: ValueInput,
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
          <ValueInput {...args} value={value} onValueChange={onChange} />
        )}
      </ControlledValue>
    );
  },
  args: { label: "Probe", value: 5, onAction: fn(), onValueChange: fn() },
} satisfies Meta<typeof ValueInput>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Probe" }));
    await expect(args.onAction).toHaveBeenCalledWith(5);
  },
};
