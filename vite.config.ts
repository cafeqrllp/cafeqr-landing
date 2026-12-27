import { resolve } from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  build: isSsrBuild
    ? undefined
    : {
        rollupOptions: {
          input: {
            main: resolve(__dirname, 'index.html'),
            invoiceTool: resolve(__dirname, 'tools/gst-vat-bill-generator/index.html'),
          },
        },
      },
}))
