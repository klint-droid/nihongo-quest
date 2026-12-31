import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';

import { getApiConfig } from '@/services/api/config';
import { tokenStorage } from '@/services/storage/secureStore';
import { ApiErrorResponse } from '@/types/api';
import { AuthTokens } from '@/types/auth';

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;
let isRefreshing = false;
let refreshWaiters: Array<(token: string | null) => void> = [];

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retriedAfterRefresh?: boolean;
}

function normalizeApiError(error: AxiosError<Partial<ApiErrorResponse>>): ApiErrorResponse {
  if (error.response) {
    return {
      status: error.response.status,
      code: error.response.data?.code ?? 'HTTP_ERROR',
      message: error.response.data?.message ?? error.message ?? 'Server request failed.',
      timestamp: error.response.data?.timestamp,
    };
  }
  return {
    status: 0,
    code: 'NETWORK_ERROR',
    message: 'Unable to reach the Nihongo Quest server. Check your Wi-Fi and backend status.',
  };
}

function notifyRefreshWaiters(token: string | null): void {
  for (const resolve of refreshWaiters) {
    resolve(token);
  }
  refreshWaiters = [];
}

function createApiClient(): AxiosInstance {
  const config = getApiConfig();

  const client = axios.create({
    baseURL: config.baseUrl,
    timeout: config.timeoutMs,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  client.interceptors.request.use(async (requestConfig: InternalAxiosRequestConfig) => {
    const accessToken = await tokenStorage.getAccessToken();
    if (accessToken) {
      requestConfig.headers.Authorization = `Bearer ${accessToken}`;
    }
    return requestConfig;
  });

  client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError<Partial<ApiErrorResponse>>) => {
      const original = error.config as RetryableRequestConfig | undefined;
      const isAuthEndpoint =
        original?.url?.includes('/auth/login') ||
        original?.url?.includes('/auth/register') ||
        original?.url?.includes('/auth/refresh');

      if (error.response?.status === 401 && original && !original._retriedAfterRefresh && !isAuthEndpoint) {
        const refreshToken = await tokenStorage.getRefreshToken();
        if (refreshToken) {
          original._retriedAfterRefresh = true;

          if (isRefreshing) {
            const newToken = await new Promise<string | null>((resolve) => {
              refreshWaiters.push(resolve);
            });
            if (newToken) {
              original.headers.Authorization = `Bearer ${newToken}`;
              return client(original);
            }
            return Promise.reject(normalizeApiError(error));
          }

          isRefreshing = true;
          try {
            const { data: newTokens } = await axios.post<AuthTokens>(
              `${config.baseUrl}/auth/refresh`,
              { refreshToken },
              { timeout: config.timeoutMs },
            );
            await tokenStorage.saveTokens(newTokens);
            notifyRefreshWaiters(newTokens.accessToken);
            original.headers.Authorization = `Bearer ${newTokens.accessToken}`;
            return client(original);
          } catch {
            notifyRefreshWaiters(null);
            await tokenStorage.clearTokens();
            unauthorizedHandler?.();
            return Promise.reject(normalizeApiError(error));
          } finally {
            isRefreshing = false;
          }
        }

        await tokenStorage.clearTokens();
        unauthorizedHandler?.();
      }

      return Promise.reject(normalizeApiError(error));
    },
  );

  return client;
}

/**
 * Centralized Axios client for the Spring Boot + JWT backend.
 * Automatically injects Bearer access tokens and refreshes expired sessions once.
 */
export const apiClient = createApiClient();
