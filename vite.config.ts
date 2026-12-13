import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// base/assetsInlineLimit are required by the framework standalone build:
// relative asset paths and "inline everything" let scripts/build-standalone.mjs
// fold the whole app into one HTML file.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: { port: 3000 },
  build: {
    assetsInlineLimit: 100_000_000, // inline every imported image/font as a data URI
  },
})
