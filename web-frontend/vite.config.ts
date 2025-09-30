import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'app': path.resolve(__dirname, './src/app'),
      'features': path.resolve(__dirname, './src/features'),
      'pages': path.resolve(__dirname, './src/pages'),
      'entities': path.resolve(__dirname, './src/entities'),
      'processes': path.resolve(__dirname, './src/processes'),
      'shared': path.resolve(__dirname, './src/shared'),
      'widgets': path.resolve(__dirname, './src/widgets'),
      'sass': path.resolve(__dirname, './src/shared/sass'),
    }
  }
})
