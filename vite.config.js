import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'TokoVariasi2Putra',
        short_name: '2Putra CNC',
        theme_color: '#1E293B',
        background_color: '#1E293B',
        display: 'standalone'
      }
    })
  ]
})