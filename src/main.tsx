import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import "./index.css";

const convexUrl = import.meta.env.VITE_CONVEX_URL;

if (!convexUrl) {
  throw new Error(
    "VITE_CONVEX_URL belum diset. Jalankan `npm run dev:convex` terlebih dahulu.",
  );
}

const convex = new ConvexReactClient(convexUrl);

registerSW({ immediate: true });

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element tidak ditemukan");
}

createRoot(root).render(
  <StrictMode>
    <ConvexAuthProvider client={convex}>
      <App />
    </ConvexAuthProvider>
  </StrictMode>,
);
