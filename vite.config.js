import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  build: {
    rolldownOptions: { input: ["index.html", "civicpulse/index.html"] },
  },
  plugins: [react()],
});
