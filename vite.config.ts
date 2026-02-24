import path from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Конфигурация сборщика:
// - react() для JSX/HMR,
// - tailwindcss() для обработки Tailwind v4,
// - алиас @ -> src для коротких импортов.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
