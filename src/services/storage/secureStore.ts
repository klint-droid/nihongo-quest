import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { STORAGE_KEYS } from '@/constants/config';
import { AuthTokens } from '@/types/auth';

const webMemoryFallback = new Map<string, string>();

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryFallback.set(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value, {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  });
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return webMemoryFallback.get(key) ?? null;
  }
  return SecureStore.getItemAsync(key);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryFallback.delete(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const tokenStorage = {
  async saveTokens(tokens: AuthTokens): Promise<void> {
    await Promise.all([
      setItem(STORAGE_KEYS.accessToken, tokens.accessToken),
      setItem(STORAGE_KEYS.refreshToken, tokens.refreshToken),
    ]);
  },
  async getAccessToken(): Promise<string | null> {
    return getItem(STORAGE_KEYS.accessToken);
  },
  async getRefreshToken(): Promise<string | null> {
    return getItem(STORAGE_KEYS.refreshToken);
  },
  async clearTokens(): Promise<void> {
    await Promise.all([
      deleteItem(STORAGE_KEYS.accessToken),
      deleteItem(STORAGE_KEYS.refreshToken),
    ]);
  },
};
