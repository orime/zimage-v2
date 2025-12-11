import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      base: mode === 'production' ? './' : '/',
      build: {
        // 如果需要直接打开 HTML，取消下面的注释
        // cssCodeSplit: false,
        // assetsInlineLimit: 100000000, // 把所有资源内联
        // rollupOptions: {
        //   output: {
        //     inlineDynamicImports: true,
        //     manualChunks: undefined,
        //   }
        // }
      },
      server: {
        port: 3000,
        host: '0.0.0.0',
        proxy: {
          '/api/proxy': {
            target: 'https://api-inference.modelscope.cn',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api\/proxy/, ''),
            configure: (proxy, options) => {
              proxy.on('error', (err, _req, _res) => {
                console.log('proxy error', err);
              });
              proxy.on('proxyReq', (proxyReq, req, _res) => {
                console.log('Sending Request to the Target:', req.method, req.url);
              });
              proxy.on('proxyRes', (proxyRes, req, _res) => {
                console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
              });
            },
          }
        }
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
