import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Three.js pèse à lui seul plus que tout le reste. L'isoler
        // permet au navigateur de le garder en cache entre deux
        // déploiements où seul le code applicatif change.
        manualChunks: {
          three: ["three", "three-stdlib"],
          r3f: ["@react-three/fiber", "@react-three/drei", "@react-three/postprocessing"],
          animation: ["gsap", "@gsap/react"],
          react: ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
  server: {
    port: 5173,
    // Le SPA parle à l'API Gateway .NET. En dev, on proxifie /api pour éviter le CORS.
    proxy: {
      "/api": {
        target: process.env.VITE_GATEWAY_URL ?? "http://localhost:5000",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
