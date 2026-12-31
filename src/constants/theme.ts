import { DarkColors, LightColors, Spacing as DesignSpacing } from './designSystem';

export { LightColors, DarkColors, Palette, Radius, Shadows, TouchTarget, Typography, FontFamily, Layout } from './designSystem';
export * from './config';

/**
 * Compatibility export aligned with the initial Expo template theme helpers.
 */
export const Colors = {
  light: {
    text: LightColors.text,
    background: LightColors.background,
    backgroundElement: LightColors.surfaceWarm,
    backgroundSelected: LightColors.surfaceMuted,
    textSecondary: LightColors.textSecondary,
  },
  dark: {
    text: DarkColors.text,
    background: DarkColors.background,
    backgroundElement: DarkColors.surfaceWarm,
    backgroundSelected: DarkColors.surfaceMuted,
    textSecondary: DarkColors.textSecondary,
  },
} as const;

export const Spacing = {
  ...DesignSpacing,
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = 80;
export const MaxContentWidth = 640;
