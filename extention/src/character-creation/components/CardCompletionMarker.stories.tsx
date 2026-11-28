import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { CardCompletionMarker } from "./CardCompletionMarker";
const meta = {
  title: "Charaktererstellung/CardCompletionMarker",
  parameters: {
    docs: {
      description: {
        component:
          "Kennzeichnet noch offene Auswahlbedingungen auf einer Karte. Die Anzahl erscheint als Hinweis, die fehlenden Bedingungen stehen im Tooltip. Sobald alle Bedingungen erfüllt sind, verschwindet die Markierung.",
      },
    },
  },
  argTypes: {
    requirements: {
      description: "Auswahlbedingungen mit Beschriftung und Erfüllungsstatus.",
    },
  },

  component: CardCompletionMarker,
  args: {
    requirements: [
      { label: "Attribute wählen", met: false },
      { label: "Merkmale wählen", met: true },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ position: "relative", height: 80 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardCompletionMarker>;
export default meta;
export const Missing: StoryObj<typeof meta> = {
  parameters: {
    docs: {
      description: {
        story:
          "Eine von zwei Bedingungen ist offen. Der Tooltip benennt die fehlende Auswahl.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("1 offen")).toBeVisible();
  },
};
export const Complete: StoryObj<typeof meta> = {
  parameters: {
    docs: {
      description: {
        story:
          "Alle Bedingungen sind erfüllt; es wird kein Hinweis mehr angezeigt.",
      },
    },
  },
  args: { requirements: [{ label: "Attribute wählen", met: true }] },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).queryByText(/offen/),
    ).not.toBeInTheDocument();
  },
};
