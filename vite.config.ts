import { fileURLToPath, URL } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import { preferencesScript } from "@ui-sdk/core"
import vue from "@vitejs/plugin-vue"
import { defineConfig, type Plugin } from "vite"
import { colorScheme } from "./src/theme.ts"

function themeBootstrap(): Plugin {
  return {
    name: "theme-bootstrap",
    transformIndexHtml: () => [
      {
        tag: "script",
        children: preferencesScript([colorScheme]),
        injectTo: "head",
      },
    ],
  }
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? "/",
  html: process.env.VITE_CSP_NONCE
    ? { cspNonce: process.env.VITE_CSP_NONCE }
    : undefined,
  plugins: [vue(), tailwindcss(), themeBootstrap()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
})
