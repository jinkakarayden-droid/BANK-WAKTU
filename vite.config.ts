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
      includeAssets: ["favicon.svg", "favicon.png", "sw-push.js", "sounds/*"],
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
            src: "favicon.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "favicon.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        importScripts: ["sw-push.js"],
        globPatterns: ["**/*.{js,css,html,ico,svg,png,mp3,wav,ogg}"],
      },
    }),
  ],
});
