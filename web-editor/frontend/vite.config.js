import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

// 获取当前文件的目录路径
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// 获取项目根目录的绝对路径
const projectRoot = path.resolve(__dirname, '../..');

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:7001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  },
  resolve: {
    alias: {
      // 添加react-native到react-native-web的别名
      'react-native': 'react-native-web',
      // 添加对RN项目共享组件的别名支持
      '@shared-components': path.resolve(projectRoot, 'shared-components')
    },
    extensions: ['.web.js', '.js', '.jsx', '.json', '.ts', '.tsx']
  },
  esbuild: {
    loader: 'jsx',
    include: /\.jsx?$/,
    exclude: []
  },
  optimizeDeps: {
    include: ['react-native-web', 'react-dom'],
    esbuildOptions: {
      loader: {
        '.js': 'jsx'
      }
    }
  },
  css: {
    modules: {
      generateScopedName: '[name]__[local]___[hash:base64:5]'
    }
  }
})