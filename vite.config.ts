import { defineConfig, UserConfig } from "vite"
import dts from "vite-plugin-dts"
import react from "@vitejs/plugin-react"
import { glob } from "glob"
import { extname, relative, resolve } from "path"
import { fileURLToPath } from "url"

import tsconfigPaths from "vite-tsconfig-paths"

export default defineConfig({
  base: "./",
  plugins: [react(), dts({ include: ["src/lib"], exclude: ["**/*.stories.*"], outDir: "dist" }), tsconfigPaths()],
  resolve: { alias: { src: resolve('src/') } },
  build: {
    sourcemap: true,
    lib: {
      entry: resolve(__dirname, "src/lib/main.ts"),
      name: "FormpipeComponents",
      formats: ["es", "cjs"],
      fileName: (format) => `formpipe-components.${format}.js`,
    },
    outDir: "output/dist",
    rollupOptions: {
      // Mark peer dependencies as external to ensure they are not included in the bundle
      external: [
        // React
        "react",
        "react-dom",
        "react/jsx-runtime",
        // Mantine
        "@mantine/core",
        "@mantine/hooks",
        // FontAwesome
        "@fortawesome/fontawesome-pro",
        "@fortawesome/fontawesome-svg-core",
        "@fortawesome/react-fontawesome",
        "@fortawesome/sharp-regular-svg-icons",
        // Custom Fonts
        "@fontsource-variable/dm-sans",
        "@fontsource-variable/lexend",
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
        assetFileNames: "assets/[name][extname]",
        entryFileNames: "[name].js",
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
        }
      },
    },
  },
}satisfies UserConfig)
