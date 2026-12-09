import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Inventaire EPI',
        short_name: 'EPI',
        description: 'Gestion des équipements de protection individuelle',
        theme_color: '#2563eb',
        background_color: '#ffffff',
        display: 'standalone', // <-- C'est ce qui permet d'avoir une app "native" sans barre d'adresse
        icons: [
          {
            src: 'icon-192.png', // Nous allons créer ces icônes à l'étape suivante
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
})
