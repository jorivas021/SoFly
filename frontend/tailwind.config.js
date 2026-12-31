/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        obsidian: '#09090d',
        surface: '#12121a',
        soflyRed: '#ef233c',
        soflyPurple: '#7c3aed'
      }
    }
  },
  plugins: []
};
