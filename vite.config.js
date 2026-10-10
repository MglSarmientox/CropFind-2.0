import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom') || id.includes('react-router-dom') || id.includes('react/')) {
              return 'vendor'
            }
            if (id.includes('motion')) return 'motion'
            if (id.includes('supabase')) return 'supabase'
            if (id.includes('lucide') || id.includes('sonner') || id.includes('clsx') || id.includes('tailwind-merge')) return 'ui'
            return 'vendor'
          }
        }
      }
    },
    cssMinify: true,
    minify: 'esbuild',
    chunkSizeWarningLimit: 1200,
    reportCompressedSize: false,
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'],
  },
})
