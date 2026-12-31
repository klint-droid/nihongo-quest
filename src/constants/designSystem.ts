import { TextStyle, ViewStyle } from 'react-native';

/**
 * Nihongo Quest 2026 Visual Design System.
 * Combines Japanese-inspired editorial calm (warm cream, forest green) with
 * playful gamified energy (#58CC78 bright green, #E85B50 torii red, #FFD76A yuzu yellow).
 */
export const Palette = {
  // Core brand colors
  green: '#58CC78',
  greenLight: '#E8F8EE',
  greenBorder: '#43B463',
  forest: '#245C46',
  forestDark: '#1A4534',
  forestSoft: '#2E7257',

  // Warm cream canvas & crisp surfaces
  cream: '#FAF9F4',
  white: '#FFFFFF',
  sageWash: '#F1F4EE',
  sageTrack: '#E8EDE6',
  hairline: 'rgba(37, 43, 40, 0.07)',
  borderStrong: '#D7DDD6',

  // Japanese red & soft yellow accents
  red: '#E85B50',
  redDeep: '#C63D32',
  redSoft: '#FDECEB',
  yellow: '#FFD76A',
  yellowDeep: '#8A5E00',
  yellowSoft: '#FFF6D8',

  // Pastel stat & activity tints (inspired by modern editorial learning UI)
  skySoft: '#E3F2FD',
  skyInk: '#256DB0',
  peachSoft: '#FDEEE3',
  peachInk: '#C46427',
  lavenderSoft: '#F0E9FC',
  lavenderInk: '#6A47B5',

  // Text hierarchy
  ink: '#252B28',
  inkSecondary: '#5E6662', // AA-accessible body secondary
  inkMuted: '#858B87', // Subtle metadata & placeholders
} as const;

export const LightColors = {
  background: Palette.cream,
  surface: Palette.white,
  surfaceWarm: Palette.sageWash,
  surfaceMuted: Palette.sageTrack,
  text: Palette.ink,
  textSecondary: Palette.inkSecondary,
  textMuted: Palette.inkMuted,
  textOnPrimary: Palette.white,
  textOnBright: Palette.ink,

  // Brand actions
  primary: Palette.forest,
  primaryBright: Palette.green,
  primarySoft: Palette.greenLight,
  primaryBorder: Palette.forestDark,

  accent: Palette.redDeep,
  accentBright: Palette.red,
  accentSoft: Palette.redSoft,
  accentBorder: '#A32D24',

  highlight: Palette.yellow,
  highlightStrong: '#E8B325',
  highlightText: Palette.yellowDeep,
  highlightSoft: Palette.yellowSoft,

  info: Palette.skyInk,
  infoSoft: Palette.skySoft,
  infoBorder: '#1C5388',

  peach: Palette.peachInk,
  peachSoft: Palette.peachSoft,

  writing: Palette.lavenderInk,
  writingSoft: Palette.lavenderSoft,
  writingBorder: '#50348C',

  border: Palette.hairline,
  borderStrong: Palette.borderStrong,
  success: Palette.forest,
  successBright: Palette.green,
  successSoft: Palette.greenLight,
  error: Palette.redDeep,
  errorSoft: Palette.redSoft,
  disabledBg: Palette.sageTrack,
  disabledText: Palette.inkSecondary,
  tabBarBg: Palette.white,
  tabBarActive: Palette.forest,
  tabBarInactive: Palette.inkMuted,
} as const;

export type AppColors = typeof LightColors;

export const DarkColors: AppColors = {
  ...LightColors,
  background: '#111614',
  surface: '#1A221E',
  surfaceWarm: '#212B26',
  surfaceMuted: '#28342E',
  text: '#F5F4EE',
  textSecondary: '#C2C8C4',
  textMuted: '#8E9791',
  primary: '#58CC78',
  primaryBright: '#58CC78',
  primarySoft: '#1D3327',
  primaryBorder: '#3CA45A',
  textOnPrimary: '#13261C',
  accentSoft: '#3A211F',
  accent: '#F0776D',
  highlightSoft: '#352C14',
  highlightText: '#FFD76A',
  infoSoft: '#1B2C3E',
  info: '#7CB8F2',
  peachSoft: '#38261B',
  peach: '#F4A26B',
  writingSoft: '#28213D',
  writing: '#B89FF2',
  border: 'rgba(255, 255, 255, 0.08)',
  borderStrong: '#36443D',
  success: '#58CC78',
  successSoft: '#1D3327',
  error: '#F0776D',
  errorSoft: '#3A211F',
  disabledBg: '#28342E',
  disabledText: '#8E9791',
  tabBarBg: '#171E1A',
  tabBarActive: '#58CC78',
  tabBarInactive: '#8E9791',
} as unknown as AppColors;

export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  section: 40,
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 30,
  pill: 999,
} as const;

export const TouchTarget = {
  min: 48,
  buttonHeight: 54,
  iconButton: 46,
} as const;

/**
 * Loaded via @expo-google-fonts/nunito in RootLayout.
 */
export const FontFamily = {
  regular: 'Nunito_500Medium',
  medium: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extraBold: 'Nunito_800ExtraBold',
  rounded: 'Nunito_700Bold',
  mono: 'monospace',
} as const;

export const Typography: Record<
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'body'
  | 'bodyBold'
  | 'label'
  | 'caption'
  | 'kanaHero'
  | 'kanaLarge',
  TextStyle
> = {
  display: {
    fontFamily: FontFamily.extraBold,
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -0.5,
  },
  h1: {
    fontFamily: FontFamily.extraBold,
    fontSize: 24,
    lineHeight: 31,
    letterSpacing: -0.3,
  },
  h2: {
    fontFamily: FontFamily.bold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.2,
  },
  h3: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    lineHeight: 23,
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  bodyBold: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    lineHeight: 22,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: 13.5,
    lineHeight: 19,
  },
  caption: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    lineHeight: 16,
  },
  kanaHero: {
    fontFamily: FontFamily.bold,
    fontSize: 64,
    lineHeight: 78,
  },
  kanaLarge: {
    fontFamily: FontFamily.bold,
    fontSize: 36,
    lineHeight: 46,
  },
};

export const Shadows: Record<'card' | 'soft' | 'floating' | 'button', ViewStyle> = {
  card: {
    shadowColor: '#1E2D24',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  soft: {
    shadowColor: '#1E2D24',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 1,
  },
  floating: {
    shadowColor: '#1E2D24',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.09,
    shadowRadius: 22,
    elevation: 6,
  },
  button: {
    shadowColor: '#1A4534',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 3,
  },
};

export const Layout = {
  maxContentWidth: 600,
  screenPadding: Spacing.lg,
  tabBarHeight: 68,
} as const;
