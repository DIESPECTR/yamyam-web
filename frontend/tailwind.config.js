/** @type {import("tailwindcss").Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#000000",  // Pure Black
        card: "rgba(255, 255, 255, 0.05)", // Brighter Glass
        obsidian: "#000000",
        glass: "rgba(255, 255, 255, 0.05)",
        "glass-highlight": "rgba(255, 255, 255, 0.1)",
        border: "rgba(255, 255, 255, 0.15)", // Stronger border
        primary: "#FFFFFF",
        secondary: "#A1A1AA",
        accent: "#FFFFFF",
        muted: "#525252",
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'SF Mono', 'monospace'],
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(0, 0, 0, 0.5)', // Deep glass shadow
        'glow': '0 0 20px rgba(255, 255, 255, 0.25)', // Stronger white glow
        'glow-strong': '0 0 30px rgba(255, 255, 255, 0.5)', // Intense glow
        'glow-text': '0 0 10px rgba(255, 255, 255, 0.5)', // Text glow
        'liquid': 'inset 0 1px 1px rgba(255, 255, 255, 0.6), 0 0 20px rgba(255, 255, 255, 0.2)', // Liquid metal feel
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.5)',
      },
      backgroundImage: {
        'glass-gradient': 'linear-gradient(180deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 100%)',
        'liquid-gradient': 'linear-gradient(135deg, #1a1a1a 0%, #000000 100%)',
        'gloss-gradient': 'linear-gradient(180deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 50%, rgba(0,0,0,0.1) 100%)',
      },
      dropShadow: {
        'glow': '0 0 10px rgba(255, 255, 255, 0.5)',
        'glow-strong': '0 0 20px rgba(255, 255, 255, 0.8)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
