import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode, command, isPreview }) => {
  // VITE_ 접두사가 없는 값도 읽는다. 이 값은 브라우저 번들에 들어가지 않는다.
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.DEV_API_PROXY_TARGET
  const useDevProxy = command === 'serve' && isPreview !== true && proxyTarget

  return {
    plugins: [react(), tailwindcss()],
    // 로컬 개발: '/api' 요청을 같은 출처로 받아 백엔드로 넘긴다(CORS 없이 쿠키·Authorization 전달).
    server: useDevProxy
      ? {
          proxy: {
            '/api': {
              target: proxyTarget,
              changeOrigin: true,
              configure(proxy) {
                const backendOrigin = new URL(proxyTarget).origin

                proxy.on('proxyReq', (proxyReq, req) => {
                  const { host, origin } = req.headers
                  if (host && origin === `http://${host}`) {
                    proxyReq.setHeader('Origin', backendOrigin)
                  }
                })
              },
            },
          },
        }
      : undefined,
  }
})
