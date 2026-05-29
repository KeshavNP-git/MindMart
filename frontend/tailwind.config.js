/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/app/**/*.{js,jsx,ts,tsx}", "./src/components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#10B981', // Calm Emerald
          dark: '#047857',
          light: '#D1FAE5',
          muted: '#A7F3D0',
        },
        secondary: {
          DEFAULT: '#84CC16', // Nature Leaf
          dark: '#65A30D',
          light: '#ECFCCB',
          muted: '#D9F99D',
        },
        background: {
          light: '#F8FAF8', // Peaceful Cream Green
          dark: '#022C22', // Deep Forest Green
        },
        surface: {
          light: '#FFFFFF',
          dark: '#064E3B', // Moss Surface
        },
        text: {
          light: '#064E3B', // Forest Text
          dark: '#ECFCCB',
        },
        coin: {
          DEFAULT: '#F59E0B', // Gold
          light: '#FEF3C7',
          dark: '#D97706',
        },
        wellness: {
          rose: '#FDA4AF',
          coral: '#FB7185',
          emerald: '#34D399',
        }
      },
      fontFamily: {
        sans: ['"Playfair Display"', 'Outfit', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '3xl': '24px',
        '4xl': '32px',
      }
    },
  },
  plugins: [],
}
