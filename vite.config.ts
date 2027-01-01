import { defineConfig, loadEnv } from 'vite'

import { writePages } from './build/pages.ts'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const [repositoryOwner, repositoryName] = (process.env.GITHUB_REPOSITORY ?? '').split('/')
const isUserPagesRepository =
  Boolean(repositoryOwner) &&
  repositoryName?.toLowerCase() === `${repositoryOwner.toLowerCase()}.github.io`
const defaultBase = repositoryName && !isUserPagesRepository ? `/${repositoryName}/` : '/'

export default defineConfig(({ mode }) => {
  const endpoint = loadEnv(mode, process.cwd(), 'VITE_').VITE_BOOKING_API_URL?.trim()
  if (endpoint && !/^https:\/\/script\.google\.com\/macros\/(?:a\/[a-z\d.-]+\/)?s\/[\w-]+\/exec$/.test(endpoint)) {
    throw new Error('VITE_BOOKING_API_URL must be a public Google Apps Script HTTPS /exec URL.')
  }
  const base = (process.env.VITE_BASE_PATH || defaultBase).replace(/\/*$/, '/')
  if (!/^\/(?:[\w.-]+\/)*$/.test(base)) throw new Error('Invalid Pages base path')
  const policy = [
    "default-src 'none'", "base-uri 'none'", "form-action 'none'",
    "script-src 'self'", "worker-src 'self'", "style-src 'self'",
    "font-src 'self'", "img-src 'self' data:",
    endpoint ? `connect-src ${endpoint} https://script.googleusercontent.com` : "connect-src 'none'",
  ].join('; ')

  return {
    worker: { format: 'es' },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'framework', test: /[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom)[\\/]/ },
              { name: 'translations', test: /[\\/]node_modules[\\/](i18next|react-i18next)[\\/]/ },
            ],
          },
        },
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'portfolio-pages',
        writeBundle({ dir }, bundle) { if (dir) writePages(dir, base, Object.keys(bundle)) },
        apply: 'build',
        transformIndexHtml: () => [{
          tag: 'meta', injectTo: 'head-prepend',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        }],
      },
    ],
    base,
  }
})
