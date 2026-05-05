import type { Config } from 'tailwindcss';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// G15: Tailwind `content` paths MUST be absolute when products are
// inside a monorepo + lib-mode build, otherwise Tailwind misses the JSX
// at build time and ships an empty stylesheet.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = (rel: string) => path.resolve(__dirname, rel);

export default {
  darkMode: ['class'],
  content: [
    ROOT('./src/**/*.{ts,tsx,js,jsx}'),
    ROOT('./source.jsx'),
  ],
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: { '2xl': '1400px' },
    },
    extend: {
      // G3: brand-isolated 6 file types only — semantic tokens live here.
      // NEVER hardcode brand colors (#hex, rgb()); always reference --hook-color-*.
      colors: {
        border: 'hsl(var(--hook-color-border))',
        background: 'hsl(var(--hook-color-background))',
        foreground: 'hsl(var(--hook-color-foreground))',
        primary: {
          DEFAULT: 'hsl(var(--hook-color-primary))',
          foreground: 'hsl(var(--hook-color-primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--hook-color-secondary))',
          foreground: 'hsl(var(--hook-color-secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--hook-color-muted))',
          foreground: 'hsl(var(--hook-color-muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--hook-color-accent))',
          foreground: 'hsl(var(--hook-color-accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--hook-color-destructive))',
          foreground: 'hsl(var(--hook-color-destructive-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--hook-color-card))',
          foreground: 'hsl(var(--hook-color-card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--hook-radius-lg)',
        md: 'var(--hook-radius-md)',
        sm: 'var(--hook-radius-sm)',
      },
    },
  },
  plugins: [],
} satisfies Config;
