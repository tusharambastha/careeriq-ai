import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const isGitHubPages =
    mode === 'gh-pages' ||
    process.env.GITHUB_PAGES === 'true' ||
    process.env.GITHUB_ACTIONS === 'true'

  const rawBase =
    process.env.VITE_BASE_PATH || (isGitHubPages ? '/careeriq-ai/' : '/')
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`

  return {
    plugins: [react()],
    base,
    server: {
      port: 3000,
      open: false,
    },
  }
})

