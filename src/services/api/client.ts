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
    const status = error.response.status;
    const serverMessage = error.response.data?.message;
    const hasSafeMessage =
      typeof serverMessage === 'string' &&
      serverMessage.trim().length > 0 &&
      status < 500;

    let message = 'Something went wrong. Please try again.';
    if (status >= 500) {
      message = 'Something went wrong on our end. Please try again in a moment.';
    } else if (hasSafeMessage) {
      message = serverMessage.trim();
    } else if (status === 401) {
      message = 'Your session expired. Please sign in again.';
    } else if (status === 403) {
      message = "You don't have permission to perform this action.";
    } else if (status === 404) {
      message = "We couldn't find what you were looking for.";
    } else if (status === 429) {
      message = 'Too many attempts. Please wait a moment and try again.';
    }

    return {
      status,
      code: error.response.data?.code ?? 'HTTP_ERROR',
      message,
      timestamp: error.response.data?.timestamp,
    };
  }

  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return {
      status: 0,
      code: 'TIMEOUT',
      message: 'Connection timed out. Please check your internet connection and try again.',
    };
  }

  return {
    status: 0,
    code: 'NETWORK_ERROR',
    message: "Can't reach the server right now. Please check your internet connection and try again.",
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
