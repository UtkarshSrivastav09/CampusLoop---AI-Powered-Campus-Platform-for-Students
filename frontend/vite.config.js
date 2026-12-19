import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', '@reduxjs/toolkit', 'react-redux', 'axios'],
  },
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('react-router-dom') || id.includes('react-dom') || id.includes('/react/')) {
            return 'vendor-react'
          }
          if (id.includes('@reduxjs') || id.includes('react-redux')) {
            return 'vendor-redux'
          }
          if (id.includes('framer-motion')) {
            return 'vendor-motion'
          }
          if (id.includes('recharts')) {
            return 'vendor-charts'
          }
          if (id.includes('mermaid') || id.includes('cytoscape') || id.includes('dagre')) {
            return 'vendor-mermaid'
          }
          if (id.includes('lucide-react') || id.includes('react-icons')) {
            return 'vendor-icons'
          }
          if (id.includes('firebase')) {
            return 'vendor-firebase'
          }
          if (id.includes('socket.io-client')) {
            return 'vendor-socket'
          }
          return undefined
        },
      },
    },
  },
})
