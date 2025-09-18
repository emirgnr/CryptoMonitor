import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/CryptoMonitor/", // repo adın neyse onu yaz
});
