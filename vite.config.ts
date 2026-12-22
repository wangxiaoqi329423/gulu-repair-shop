import {defineConfig} from 'vite'
export default defineConfig({
  base: './',
  build: {target: ['chrome91','safari15'], chunkSizeWarningLimit: 1800}
})
