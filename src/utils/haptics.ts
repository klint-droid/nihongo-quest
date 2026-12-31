import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Subtle cross-platform haptic feedback helpers.
 * Safe no-op on web or devices without haptic motors.
 */
export function triggerLightImpact(): void {
  if (Platform.OS === 'web') {
    return;
  }
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function triggerSuccessHaptic(): void {
  if (Platform.OS === 'web') {
    return;
  }
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

export function triggerErrorHaptic(): void {
  if (Platform.OS === 'web') {
    return;
  }
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
}

export function triggerSelectionHaptic(): void {
  if (Platform.OS === 'web') {
    return;
  }
  void Haptics.selectionAsync().catch(() => {});
}
