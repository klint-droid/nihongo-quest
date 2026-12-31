import { API_DEFAULTS, AppEnvironment } from '@/constants/config';

export interface ApiConfig {
  environment: AppEnvironment;
  baseUrl: string;
  timeoutMs: number;
}

function resolveEnvironment(): AppEnvironment {
  const raw = process.env.EXPO_PUBLIC_APP_ENV;
  if (raw === 'production' || raw === 'staging' || raw === 'development') {
    return raw;
  }
  return __DEV__ ? 'development' : 'production';
}

export function getApiConfig(): ApiConfig {
  const environment = resolveEnvironment();
  const envBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

  return {
    environment,
    baseUrl: envBaseUrl && envBaseUrl.trim().length > 0 ? envBaseUrl.trim() : API_DEFAULTS.baseUrls[environment],
    timeoutMs: API_DEFAULTS.timeoutMs,
  };
}
