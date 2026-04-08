export const H3_RESOLUTION = 10;
export const H3_RESOLUTION_ZOOMED_OUT = 8;
export const GPS_UPDATE_INTERVAL_MS = 1000;
export const GPS_DISTANCE_INTERVAL_M = 3;
export const GPS_SMOOTH_MIN_DISTANCE_M = 5;
export const MAP_DEBOUNCE_MS = 3000;
export const MAX_VISIBLE_HEXAGONS = 2000;
export const ZONE_FADE_DURATION_MS = 300;
export const ZONE_CLAIM_ANIMATION_MS = 400;
export const TAKEOVER_TIMEOUT_MINUTES = 30;

export const COLORS = {
  primary: '#00E5CC',
  primaryDark: '#00B8A3',
  primaryDimmed: '#00E5CC26',
  bg: '#0A0A0F',
  surface: '#111118',
  surface2: '#18181F',
  surfaceOffset: '#1F1F28',
  surfaceDynamic: '#26262F',
  border: '#2A2A35',
  text: '#F0F0F5',
  textMuted: '#8888A0',
  textFaint: '#444455',
  success: '#00C853',
  error: '#FF4D6D',
  warning: '#FFB300',
  zone: {
    red: '#FF4D6D',
    orange: '#FF8500',
    yellow: '#FFD600',
    green: '#00C853',
    teal: '#00E5CC',
    blue: '#2979FF',
    purple: '#AA00FF',
    pink: '#F50057',
  },
} as const;

export const ZONE_COLORS = Object.entries(COLORS.zone).map(([name, hex]) => ({
  name,
  hex,
}));

export const TYPOGRAPHY = {
  heroXL: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 48, lineHeight: 52 },
  hero: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 32, lineHeight: 36 },
  h1: { fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 24 },
  h2: { fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 20 },
  h3: { fontFamily: 'SpaceGrotesk_500Medium', fontSize: 16 },
  body: { fontFamily: 'Inter_400Regular', fontSize: 15, lineHeight: 22 },
  bodyS: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 18 },
  label: { fontFamily: 'Inter_500Medium', fontSize: 11, letterSpacing: 0.8 },
  mono: { fontFamily: 'SpaceMono_400Regular', fontSize: 13 },
} as const;

export const TRAINING_PLANS = [
  { id: '5k-beginner', name: '5K Beginner', emoji: '🏃', weeks: 6, level: 'beginner' },
  { id: '10k-intermediate', name: '10K Intermediate', emoji: '🚀', weeks: 8, level: 'intermediate' },
  { id: 'half-marathon', name: 'Half Marathon', emoji: '🏅', weeks: 12, level: 'advanced' },
  { id: 'marathon', name: 'Marathon', emoji: '🎖', weeks: 16, level: 'expert' },
  { id: 'interval-speed', name: 'Interval Speed', emoji: '⚡', weeks: 0, level: 'all' },
] as const;
