/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },

        /* ─── Charte graphique officielle EPT ─── */
        ept: {
          sidebar:       '#0A1628',
          blue: {
            50:  '#EEF3FC',
            100: '#D4E0FA',
            200: '#A8C0F5',
            500: '#2752C9',
            700: '#1A3A8F',
            900: '#0D2260',
          },
          gold: {
            DEFAULT: '#E8B800',
            light:   '#FEF3C7',
            dark:    '#92600A',
          },
          red: {
            DEFAULT: '#CC1F1F',
            light:   '#FEE2E2',
            dark:    '#991B1B',
          },
          flame: {
            orange: '#E85D10',
            yellow: '#F5C842',
            light:  '#FDE8D8',
            dark:   '#C04A0A',
          },
          bg:      '#F8FAFC',
          surface: '#FFFFFF',
          border:  '#E2E8F0',
        },

        /* ─── Badges de rôles RBAC ─── */
        role: {
          young:     { bg: '#F1F5F9', text: '#475569' },
          animator:  { bg: '#D4E0FA', text: '#1A3A8F' },
          pastor:    { bg: '#EDE9FE', text: '#5B21B6' },
          moderator: { bg: '#FDE8D8', text: '#C04A0A' },
          admin:     { bg: '#FEE2E2', text: '#991B1B' },
        },

        /* ─── Statuts ─── */
        status: {
          active:   { bg: '#E1F5EE', text: '#0F6E56' },
          pending:  { bg: '#FEF3C7', text: '#92400E' },
          suspended:{ bg: '#FEE2E2', text: '#991B1B' },
          archived: { bg: '#F1F5F9', text: '#475569' },
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
