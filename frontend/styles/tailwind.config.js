window.tailwind = window.tailwind || {};
window.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // AttendX Material 3 Semantic & Tonal Palette
        'success': '#146C2E',
        'on-success': '#FFFFFF',
        'success-container': '#C4EED0',
        'on-success-container': '#072711',
        'warning': '#8C5000',
        'on-warning': '#FFFFFF',
        'warning-container': '#FFDCBE',
        'on-warning-container': '#2C1600',
        'light-primary': '#2563EB',
        'light-primary-hover': '#1D4ED8',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#2563EB',
        'light-on-primary-container': '#CED9FF',
        'light-secondary': '#4B5D8C',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#DBEAFE',
        'light-on-secondary-container': '#1D4ED8',
        'light-tertiary': '#802B00',
        'light-on-tertiary': '#FFFFFF',
        'light-tertiary-container': '#A83B00',
        'light-on-tertiary-container': '#FFCFBE',
        'light-error': '#BA1A1A',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD6',
        'light-on-error-container': '#93000A',
        'light-background': '#FAF8FF',
        'light-on-background': '#0F172A',
        'light-surface': '#FAF8FF',
        'light-surface-dim': '#D9D9E4',
        'light-surface-bright': '#FAF8FF',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#F3F3FD',
        'light-surface-container': '#EDEDF8',
        'light-surface-container-high': '#E7E7F2',
        'light-surface-container-highest': '#E1E2EC',
        'light-on-surface': '#0F172A',
        'light-surface-variant': '#DFE2F3',
        'light-on-surface-variant': '#334155',
        'light-outline': '#64748B',
        'light-outline-variant': '#C3C6D6',
        'light-inverse-surface': '#2E3038',
        'light-inverse-on-surface': '#F0F0FB',
        'light-inverse-primary': '#B2C5FF',
        'light-shadow': '#000000',
        'light-scrim': '#000000',

        'dark-primary': '#B2C5FF',
        'dark-on-primary': '#002B72',
        'dark-primary-container': '#0B57D0',
        'dark-on-primary-container': '#CED9FF',
        'dark-secondary': '#B3C5FB',
        'dark-on-secondary': '#1C2E5B',
        'dark-secondary-container': '#334573',
        'dark-on-secondary-container': '#A2B4E9',
        'dark-tertiary': '#FFB599',
        'dark-on-tertiary': '#5A1C00',
        'dark-tertiary-container': '#A83B00',
        'dark-on-tertiary-container': '#FFCFBE',
        'dark-error': '#FFB4AB',
        'dark-on-error': '#690005',
        'dark-error-container': '#93000A',
        'dark-on-error-container': '#FFDAD6',
        'dark-background': '#11131A',
        'dark-on-background': '#E1E2EC',
        'dark-surface': '#11131A',
        'dark-surface-dim': '#11131A',
        'dark-surface-bright': '#373941',
        'dark-surface-container-lowest': '#0C0E15',
        'dark-surface-container-low': '#191B23',
        'dark-surface-container': '#1D1F27',
        'dark-surface-container-high': '#282A31',
        'dark-surface-container-highest': '#32343C',
        'dark-on-surface': '#E1E2EC',
        'dark-surface-variant': '#424654',
        'dark-on-surface-variant': '#C3C6D6',
        'dark-outline': '#8D909F',
        'dark-outline-variant': '#424654',
        'dark-inverse-surface': '#E1E2EC',
        'dark-inverse-on-surface': '#2E3038',
        'dark-inverse-primary': '#0856CF',
        'dark-shadow': '#000000',
        'dark-scrim': '#000000',

        // Legacy CSS-variable aliases mapped to M3 tokens
        app: 'var(--bg)',
        elevated: 'var(--bg-elevated)',
        surface: 'var(--surface)',
        surface2: 'var(--surface2)',
        'surface-hover': 'var(--surface-hover)',
        'surface-tint': 'var(--surface-tint)',
        input: 'var(--input-bg)',
        header: 'var(--header-bg)',
        theme: 'var(--border)',
        strong: 'var(--border-strong)',
        primary: {
          DEFAULT: 'var(--primary)',
          hover: 'var(--primary-hover)',
          text: 'var(--primary-text)'
        },
        accent: {
          DEFAULT: 'var(--accent)',
          2: 'var(--accent2)'
        },
        danger: {
          DEFAULT: 'var(--danger)',
          bg: 'var(--danger-bg)'
        },
        main: 'var(--text)',
        secondary: 'var(--text-secondary)',
        muted: 'var(--muted)'
      },
      borderRadius: {
        'sm': '8px',
        'DEFAULT': '12px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px'
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        'section': '48px',
        'page-margin': '32px'
      },
      fontFamily: {
        'display': ['"Mulish"', 'sans-serif'],
        'headline': ['"Mulish"', 'sans-serif'],
        'title': ['"Instrument Sans"', 'sans-serif'],
        'body': ['"Instrument Sans"', 'sans-serif'],
        'label': ['"Instrument Sans"', 'sans-serif'],
        'sans': ['"Instrument Sans"', '"Mulish"', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        'mono': ['"Source Code Pro"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      fontSize: {
        'display-md': ['36px', { lineHeight: '44px', letterSpacing: '-0.5px', fontWeight: '700' }],
        'display-md-mobile': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'headline-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '600' }],
        'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '600' }],
        'title-lg': ['18px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
        'title-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '400' }],
        'body-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '500' }],
        'label-md': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '500' }],
        'label-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.4px', fontWeight: '500' }],
        'mono-md': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '500' }],
        'mono-sm': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '400' }]
      },
      transitionDuration: {
        'state-change': '100ms',
        'surface-enter': '200ms',
        'surface-exit': '150ms'
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms'
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)'
      },
      boxShadow: {
        card: '0 1px 3px rgba(0, 0, 0, 0.08)',
        'btn-primary': '0 1px 2px rgba(0, 65, 162, 0.16)',
        toast: '0 8px 24px rgba(25, 27, 35, 0.18)'
      },
      keyframes: {
        slideIn: {
          '0%': { opacity: '0', transform: 'translateY(-4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        modalIn: {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' }
        }
      },
      animation: {
        'slide-in': 'slideIn 0.2s cubic-bezier(0.2, 0, 0, 1) forwards',
        'modal-in': 'modalIn 0.2s cubic-bezier(0.2, 0, 0, 1) forwards'
      }
    }
  }
};
