import { defineConfig, loadEnv } from 'vite'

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
  const policy = [
    "default-src 'none'", "base-uri 'none'", "form-action 'none'",
    "script-src 'self'", "style-src 'self' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data:",
    endpoint ? `connect-src ${endpoint} https://script.googleusercontent.com` : "connect-src 'none'",
  ].join('; ')

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'pages-csp',
        apply: 'build',
        transformIndexHtml: () => [{
          tag: 'meta', injectTo: 'head-prepend',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        }],
      },
    ],
    base: process.env.VITE_BASE_PATH ?? defaultBase,
  }
})
