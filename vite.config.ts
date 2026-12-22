import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// El sitio compilado queda en docs/, listo para GitHub Pages o cualquier hosting con HTTPS.
export default defineConfig({
  base: './',
  build: { outDir: 'docs', emptyOutDir: true, chunkSizeWarningLimit: 4000 },
  plugins: [react()],
})
