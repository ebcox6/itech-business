import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/assess/',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: '../assess',
    emptyOutDir: true,
  },
})
