import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-vendor',
              test: /node_modules[\\/]three[\\/]/,
              priority: 30,
            },
            {
              name: 'fiber-vendor',
              test: /node_modules[\\/]@react-three[\\/]fiber[\\/]/,
              priority: 20,
            },
            {
              name: 'drei-vendor',
              test: /node_modules[\\/]@react-three[\\/]drei[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
})
