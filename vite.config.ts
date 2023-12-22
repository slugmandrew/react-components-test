import { defineConfig } from "vite"
import dts from "vite-plugin-dts"
import react from "@vitejs/plugin-react"
import { glob } from "glob"
import { extname, relative, resolve } from "path"
import { fileURLToPath } from "url"

export default defineConfig({
  plugins: [react(), dts({ include: ["lib"] })],
  build: {
    lib: {
      entry: resolve(__dirname, "lib/main.ts"),
      name: "FormpipeComponents",
      //formats: ["es"], // Just bundle for ESM as we're only targeting React
    },
    rollupOptions: {
      // mark peer dependencies as external to ensure they are not included in the bundle
      external: ["react", "react-dom", "react/jsx-runtime", "styled-components", "color", "@tippyjs/react"], // Mark peer dependencies as external
      // generate entry points for each component, allowing consumers to import only what they need
      input: Object.fromEntries(
        glob.sync("lib/**/*.{ts,tsx}").map((file) => [
          // The name of the entry point
          // lib/nested/foo.ts becomes nested/foo
          relative("lib", file.slice(0, file.length - extname(file).length)),
          // The absolute path to the entry file
          // lib/nested/foo.ts becomes /project/lib/nested/foo.ts
          fileURLToPath(new URL(file, import.meta.url)),
        ])
      ),
      output: {
        // name things appropriately
        assetFileNames: "assets/[name][extname]",
        entryFileNames: "[name].js",
      },
    },
  },
})
