import { defineConfig } from "vite"
import dts from "vite-plugin-dts"
import react from "@vitejs/plugin-react"
import { glob } from "glob"
import { extname, relative, resolve } from "path"
import { fileURLToPath } from "url"
import tsconfigPaths from "vite-tsconfig-paths"

export default defineConfig({
  plugins: [
    react(),
    dts({ include: ["src/lib", "src/global"], exclude: ["**/*.stories.*"], outDir: "dist", tsconfigPath: "./tsconfig.build.json" }),
    tsconfigPaths(),
  ],
  optimizeDeps: { exclude: ["@playwright/test"] },
  build: {
    assetsInlineLimit: 32768, // 32kb - ensure fonts are embedded as Base64
    sourcemap: true,
    minify: false,
    lib: {
      entry: {
        main: resolve(__dirname, "src/lib/main.ts"),
        testing: resolve(__dirname, "src/lib/testing.ts"),
      },
      name: "LasernetComponents",
      formats: ["es", "cjs"],
    },
    cssCodeSplit: true,
    outDir: "dist",
    rollupOptions: {
      // Mark peer dependencies as external to ensure they are not included in the bundle
      external: [
        // React
        "react",
        "react-dom",
        "react/jsx-runtime",
        // Mantine
        "@mantine/code-highlight",
        "@mantine/core",
        "@mantine/dates",
        "@mantine/form",
        "@mantine/hooks",
        "@mantine/notifications",
        // Other peer dependencies
        "dayjs",
        "zustand",
        // Playwright
        "@playwright/test",
      ],
      // Generate entry points for each component, allowing consumers to import only what they need
      input: Object.fromEntries(
        glob.sync("src/lib/**/*.{ts,tsx}", { ignore: ["**/*.stories.*"] }).map((file) => [
          // The name of the entry point
          // src/lib/nested/foo.ts becomes nested/foo
          relative("src", file.slice(0, file.length - extname(file).length)),
          // The absolute path to the entry file
          // src/lib/components/foo.ts becomes /dist/lib/nested/foo.ts
          fileURLToPath(new URL(file, import.meta.url)),
        ]),
      ),
      output: {
        // name things appropriately
        assetFileNames: "lib/components/[name]/[name][extname]",
        entryFileNames: "[name].[format].js",
      },
    },
  },
})
