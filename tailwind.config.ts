import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand:  'var(--brand)',
        accent: 'var(--accent)',
        warn:   'var(--warn)',
        bg:     'var(--bg)',
      },
    },
  },
  plugins: [],
}

export default config
