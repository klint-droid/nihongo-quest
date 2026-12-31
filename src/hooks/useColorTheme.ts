import { useColorScheme } from 'react-native';

import { AppColors, DarkColors, LightColors } from '@/constants/designSystem';

export function useColorTheme(): { colors: AppColors; isDark: boolean } {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  return {
    colors: isDark ? DarkColors : LightColors,
    isDark,
  };
}
