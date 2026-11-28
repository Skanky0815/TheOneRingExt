import axios, { AxiosError } from "axios";
import { character } from "./fixtures";
import type { Character } from "../character-sheet/context/CharacterSheetContext";

let characters: Character[] = [];
export const requests: { method: string; url: string; data: unknown }[] = [];
export function resetApi(data: Character[] = [character]) {
  characters = structuredClone(data);
  requests.length = 0;
}
const client = axios.create({
  adapter: async (config) => {
    const url = config.url ?? "";
    const method = config.method ?? "get";
    const data =
      typeof config.data === "string" ? JSON.parse(config.data) : config.data;
    requests.push({ method, url, data });
    let result: unknown = characters;
    const id = url.split("/")[2];
    if (method === "get") {
      const room = new URL(url, "http://storybook.local").searchParams.get(
        "roomId",
      );
      result = room ? characters.filter((c) => c.roomId === room) : characters;
    } else if (method === "post") {
      characters.push(data);
      result = data;
    } else if (method === "delete") {
      characters = characters.filter((c) => c.id !== id);
      result = null;
    } else if (method === "patch") {
      characters = characters.map((c) => ({
        ...c,
        roomId:
          c.id === id
            ? data.roomId
            : c.roomId === data.roomId
              ? null
              : c.roomId,
      }));
    } else if (method === "put") {
      characters = characters.map((c) => (c.id === id ? { ...c, ...data } : c));
      result = data;
    } else {
      throw new AxiosError(`Unhandled Storybook request: ${method} ${url}`);
    }
    return {
      data: structuredClone(result),
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    };
  },
});
export default client;
