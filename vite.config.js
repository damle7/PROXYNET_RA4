import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const url = env.VITE_SUPABASE_URL;
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if ((url || key) && (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url) ||
    !/^sb_publishable_[\w-]{20,}$/.test(key))) {
    throw new Error("Configura la URL de Supabase y una clave pública sb_publishable_ válida.");
  }
  return {
    plugins: [react()],
    build: {
      rolldownOptions: {
        output: { codeSplitting: { groups: [{ name: "supabase", test: /@supabase/ }] } },
      },
    },
  };
});
