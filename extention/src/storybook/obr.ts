import { fn } from "storybook/test";

type Message = { data: unknown };
const listeners = new Map<string, Set<(message: Message) => void>>();
const obr = {
  isAvailable: false,
  isReady: true,
  onReady: fn((callback: () => void) => callback()),
  theme: {
    getTheme: fn(async () => ({ mode: "LIGHT" })),
    onChange: fn((_callback: unknown) => () => {}),
  },
  room: { id: "storybook-room" },
  player: {
    id: "storybook-player",
    getId: fn(async () => "storybook-player"),
    setName: fn(async (_name: string) => {}),
  },
  notification: {
    show: fn(async (_message: string, _variant?: string) => "notification"),
  },
  viewport: { getWidth: fn(async () => 1280), getHeight: fn(async () => 800) },
  action: { close: fn(async () => {}) },
  popover: {
    open: fn(async (_options: unknown) => {}),
    close: fn(async (_id: string) => {}),
  },
  broadcast: {
    onMessage: fn((channel: string, callback: (message: Message) => void) => {
      const callbacks = listeners.get(channel) ?? new Set();
      callbacks.add(callback);
      listeners.set(channel, callbacks);
      return () => {
        callbacks.delete(callback);
      };
    }),
    sendMessage: fn(
      async (channel: string, data: unknown, _options?: unknown) => {
        listeners.get(channel)?.forEach((callback) => callback({ data }));
      },
    ),
  },
};
export function resetObr() {
  listeners.clear();
  obr.onReady.mockClear();
  obr.player.getId.mockClear();
  obr.player.setName.mockClear();
  obr.notification.show.mockClear();
  obr.popover.open.mockClear();
  obr.popover.close.mockClear();
  obr.broadcast.onMessage.mockClear();
  obr.broadcast.sendMessage.mockClear();
}
export default obr;
