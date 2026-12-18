import { endpointPlanes } from "./src/services/endpoint.js";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { apiLocal } from "./server/local.js";

export default defineConfig(({ mode }) => {
  const remoto = endpointPlanes(loadEnv(mode, process.cwd()).VITE_PLANES_URL) !== "/api/planes";
  const conectar = (server) => {
    if (!remoto) server.middlewares.use(apiLocal());
  };
  return {
    plugins: [react(), {
      name: "planes-locales",
      configureServer: conectar,
      configurePreviewServer: conectar,
    }],
  };
});
