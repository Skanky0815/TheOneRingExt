import * as axios from "axios";
import OBR from "@owlbear-rodeo/sdk";

const apiClient = axios.create({
  baseURL: "http://localhost:8080/api",
  timeout: 10000,
});

apiClient.interceptors.request.use(async (config) => {
  const playerId = await OBR.player.getId();
  config.headers["tor-player-id"] = playerId;
  return config;
});

export default apiClient;
