/**
 * Tailwind CSS configuration for AgentVerse UI.
 * Uses class‑based dark mode, custom palette, and glass‑morphism utilities.
 */
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#09090B',
        card: 'rgba(255,255,255,0.04)',
        border: 'rgba(255,255,255,0.08)',
        accent: '#3B82F6',
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      borderRadius: { xl: '24px' },
      boxShadow: { glass: '0 4px 30px rgba(0,0,0,0.1)' },
      backdropBlur: { xs: '2px', sm: '4px', md: '8px' },
    },
  },
  plugins: [],
};
