import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#00E5CC', dark: '#00B8A3', dimmed: '#00E5CC26' },
        bg: '#0A0A0F',
        surface: { DEFAULT: '#111118', '2': '#18181F', offset: '#1F1F28', dynamic: '#26262F' },
        border: '#2A2A35',
        text: { DEFAULT: '#F0F0F5', muted: '#8888A0', faint: '#444455' },
        zone: { red: '#FF4D6D', orange: '#FF8500', yellow: '#FFD600', green: '#00C853', teal: '#00E5CC', blue: '#2979FF', purple: '#AA00FF', pink: '#F50057' },
        success: '#00C853',
        error: '#FF4D6D',
        warning: '#FFB300',
      },
      fontFamily: {
        'heading-bold': ['SpaceGrotesk_700Bold'],
        'heading-semi': ['SpaceGrotesk_600SemiBold'],
        'heading-medium': ['SpaceGrotesk_500Medium'],
        'body': ['Inter_400Regular'],
        'body-medium': ['Inter_500Medium'],
        'mono': ['SpaceMono_400Regular'],
      },
    },
  },
  plugins: [],
} satisfies Config;
