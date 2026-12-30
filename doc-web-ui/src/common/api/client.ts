import axios from 'axios'

// Only in the dev server: a production build never contains the demo data.
export const isDemo: boolean = import.meta.env.DEV && import.meta.env.VITE_DEMO_DATA === 'true'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api/v1',
  ...(isDemo && { adapter: async (config) => (await import('./demo/adapter')).demoAdapter(config) }),
})
