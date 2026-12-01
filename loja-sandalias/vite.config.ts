import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// SINGLE=1 gera um bundle único (sem chunks dinâmicos) para o arquivo HTML autônomo.
const single = process.env.SINGLE === '1'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    chunkSizeWarningLimit: 1600,
    ...(single && {
      outDir: 'dist-single',
      cssCodeSplit: false,
      modulePreload: false,
      rollupOptions: { output: { inlineDynamicImports: true } },
    }),
  },
})
