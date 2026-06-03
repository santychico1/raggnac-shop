/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta técnica: azul profundo, gris pizarra, acentos verde/naranja.
        brand: {
          50: '#eef4fb',
          100: '#d6e4f3',
          500: '#1e40af', // azul confianza
          600: '#1e3a8a',
          700: '#172554',
          900: '#0b1736',
        },
        slate: {
          850: '#172033',
        },
        accent: {
          green: '#16a34a',   // CTA disponibilidad
          orange: '#ea580c',  // alertas/stock bajo
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 16px -4px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
