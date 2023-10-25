import { defineConfig } from "vite"

export default defineConfig({
  build: {
    lib: {
      entry: "./src/main.ts",
      formats: ["es"],
    },
    rollupOptions: {
      external: ["react", "react-dom"], // Mark peer dependencies as external
    },
  },
})
