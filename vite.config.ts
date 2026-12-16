import { fileURLToPath, URL } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import vue from "@vitejs/plugin-vue"
import { defineConfig } from "vite"

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? "/",
  html: process.env.VITE_CSP_NONCE
    ? { cspNonce: process.env.VITE_CSP_NONCE }
    : undefined,
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
})
