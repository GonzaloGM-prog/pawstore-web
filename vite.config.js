import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Vite es el "servidor de desarrollo" y empaquetador del frontend.
// Los dos plugins le enseñan a entender React (JSX) y Tailwind.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
