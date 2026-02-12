/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'display': ['Playfair Display', 'Georgia', 'serif'],
        'body': ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        'sans': ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        'serif': ['Playfair Display', 'Georgia', 'serif'],
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
        '7xl': ['4.5rem', { lineHeight: '1' }],
        '8xl': ['6rem', { lineHeight: '1' }],
        '9xl': ['8rem', { lineHeight: '1' }],
      },
      letterSpacing: {
        'tighter': '-0.05em',
        'tight': '-0.025em',
        'normal': '0em',
        'wide': '0.025em',
        'wider': '0.05em',
        'widest': '0.1em',
      },
      colors: {
        // Enhanced theme color mapping
        'theme-bg-primary': 'var(--color-bg-primary)',
        'theme-bg-secondary': 'var(--color-bg-secondary)',
        'theme-bg-tertiary': 'var(--color-bg-tertiary)',
        'theme-bg-elevated': 'var(--color-bg-elevated)',
        'theme-surface-primary': 'var(--color-surface-primary)',
        'theme-surface-secondary': 'var(--color-surface-secondary)',
        'theme-surface-hover': 'var(--color-surface-hover)',
        'theme-surface-active': 'var(--color-surface-active)',
        'theme-text-primary': 'var(--color-text-primary)',
        'theme-text-secondary': 'var(--color-text-secondary)',
        'theme-text-tertiary': 'var(--color-text-tertiary)',
        'theme-text-muted': 'var(--color-text-muted)',
        'theme-text-disabled': 'var(--color-text-disabled)',
        'theme-brand': 'var(--color-brand-primary)',
        'theme-brand-hover': 'var(--color-brand-hover)',
        'theme-brand-active': 'var(--color-brand-active)',
        'theme-brand-light': 'var(--color-brand-light)',
        'theme-border': 'var(--color-border-primary)',
        'theme-border-secondary': 'var(--color-border-secondary)',
        'theme-border-tertiary': 'var(--color-border-tertiary)',
        'theme-divider': 'var(--color-divider)',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      borderRadius: {
        'xs': '0.125rem',
        'sm': '0.375rem',
        'md': '0.5rem',
        'lg': '0.75rem',
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      boxShadow: {
        'theme-xs': 'var(--shadow-xs)',
        'theme-sm': 'var(--shadow-sm)',
        'theme-md': 'var(--shadow-md)',
        'theme-lg': 'var(--shadow-lg)',
        'theme-xl': 'var(--shadow-xl)',
        'theme-2xl': 'var(--shadow-2xl)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.5s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [
    function({ addUtilities, addComponents }) {
      // Custom scrollbar utilities
      addUtilities({
        '.scrollbar-hide': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
          '&::-webkit-scrollbar': {
            display: 'none'
          }
        },
        '.scrollbar-thin': {
          'scrollbar-width': 'thin',
          'scrollbar-color': 'var(--color-brand-primary) var(--color-surface-primary)',
          '&::-webkit-scrollbar': {
            width: '8px'
          },
          '&::-webkit-scrollbar-track': {
            background: 'var(--color-surface-primary)',
            'border-radius': '9999px'
          },
          '&::-webkit-scrollbar-thumb': {
            background: 'var(--color-brand-primary)',
            'border-radius': '9999px',
            transition: 'background-color 0.2s ease'
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: 'var(--color-brand-hover)'
          }
        }
      });
      
      // Professional component classes
      addComponents({
        '.btn-primary': {
          '@apply bg-theme-brand text-black font-semibold tracking-wide rounded-lg px-6 py-3 transition-all duration-200 hover:bg-theme-brand-hover hover:-translate-y-0.5 hover:shadow-theme-lg active:translate-y-0 active:bg-theme-brand-active focus:outline-none focus:ring-2 focus:ring-theme-brand focus:ring-offset-2': {},
        },
        '.btn-secondary': {
          '@apply bg-theme-surface-primary text-theme-text-primary border border-theme-border font-medium tracking-wide rounded-lg px-6 py-3 transition-all duration-200 hover:bg-theme-surface-hover hover:-translate-y-0.5 hover:shadow-theme-md active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-theme-brand focus:ring-offset-2': {},
        },
        '.card': {
          '@apply bg-theme-bg-elevated border border-theme-border rounded-xl p-6 shadow-theme-sm hover:border-theme-border-secondary hover:shadow-theme-md transition-all duration-200': {},
        },
        '.input': {
          '@apply bg-theme-bg-secondary border border-theme-border rounded-lg px-4 py-3 font-body text-theme-text-primary placeholder:text-theme-text-muted transition-all duration-200 focus:outline-none focus:border-theme-brand focus:ring-2 focus:ring-theme-brand-light': {},
        },
        '.glass-card': {
          '@apply backdrop-blur-md bg-opacity-60 border border-opacity-20 rounded-xl shadow-theme-xl': {},
        }
      });
    }
  ],
}
