import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  base: "/BANK-WAKTU/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      devOptions: {
        enabled: true,
      },
      includeAssets: ["favicon.svg", "sounds/*"],
      manifest: {
        name: "Bank Waktu",
        short_name: "Bank Waktu",
        description: "Kelola waktu bebas dan tugas harianmu.",
        theme_color: "#f5f0e8",
        background_color: "#f5f0e8",
        display: "standalone",
        start_url: "/BANK-WAKTU/",
        scope: "/BANK-WAKTU/",
        icons: [
          {
            src: "favicon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any",
          },
          {
            src: "favicon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,svg,mp3,wav,ogg}"],
      },
    }),
  ],
});
