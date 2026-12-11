import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function campusConnectLiveServerCompat() {
  return {
    name: 'campus-connect-live-server-compat',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(
          /<script id="cc-bootstrap">[\s\S]*?<\/script>/,
          '<script type="module" src="/src/main.jsx"></script>'
        )
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: process.env.VITE_BASE_PATH || './',
  plugins: [campusConnectLiveServerCompat(), react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'assets/campus-connect.js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'assets/campus-connect.css'
          }
          return 'assets/[name]-[hash][extname]'
        },
      },
    },
  },
})
