import { defineConfig } from "vite"
import dts from "vite-plugin-dts"
import react from "@vitejs/plugin-react"

export default defineConfig({
  build: {
    lib: {
      entry: "./lib/main.ts",
      name: "FormpipeComponents",
      formats: ["es"],
    },
    rollupOptions: {
      external: ["react", "react-dom", "styled-components", "color", "@tippyjs/react"], // Mark peer dependencies as external
    },
  },
  plugins: [react(), dts({ include: ["lib"] })],
})
