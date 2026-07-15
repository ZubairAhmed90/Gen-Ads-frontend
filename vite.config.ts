import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          "vendor-query": ["@tanstack/react-query"],
          "vendor-charts": ["recharts"],
          "vendor-flow": ["reactflow"],
          "vendor-calendar": ["react-big-calendar"],
          "vendor-socket": ["socket.io-client"],
          "vendor-zustand": ["zustand"]
        }
      }
    }
  },
  server: {
    port: 5173
  }
});
