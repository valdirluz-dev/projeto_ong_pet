import type { ApiErrorResponse, AuthSession, UsuarioPublico } from '../types/ongpet';

const DEFAULT_API_BASE_URL = 'http://localhost:8080/api';
const SESSION_STORAGE_KEY = 'ongpet_session_v1';

export function getApiBaseUrl(): string {
    const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
    if (!configured) {
        return DEFAULT_API_BASE_URL;
    }
    return configured.replace(/\/+$/, '');
}

export class ApiClientError extends Error {
    public readonly status: number;
    public readonly response: ApiErrorResponse;

    constructor(response: ApiErrorResponse) {
        super(response.message || 'Erro na requisição à API');
        this.name = 'ApiClientError';
        this.status = response.status;
        this.response = response;
    }
}

export interface LoginApiResponse {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    expiresIn: number;
    usuario: UsuarioPublico;
}

export interface RefreshApiResponse {
    accessToken: string;
}

export function readStoredSession(): AuthSession | null {
    if (typeof window === 'undefined') return null;
    try {
        const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as AuthSession;
        if (!parsed?.accessToken || !parsed?.usuario?.id) return null;
        return parsed;
    } catch {
        return null;
    }
}

export function writeStoredSession(session: AuthSession | null): void {
    if (typeof window === 'undefined') return;
    try {
        if (!session) {
            window.localStorage.removeItem(SESSION_STORAGE_KEY);
            return;
        }
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
        // Ignora falhas de armazenamento em modos restritos do navegador
    }
}

export function buildAuthSessionFromLogin(data: LoginApiResponse): AuthSession {
    const expiresAt = Date.now() + (data.expiresIn > 0 ? data.expiresIn : 900_000);
    return {
        usuario: data.usuario,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresAt,
    };
}

let refreshInFlight: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
    const currentSession = readStoredSession();
    if (!currentSession?.refreshToken) {
        return null;
    }

    if (!refreshInFlight) {
        refreshInFlight = (async () => {
            try {
                const res = await fetch(`${getApiBaseUrl()}/v1/auth/refresh`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                    },
                    body: JSON.stringify({ refreshToken: currentSession.refreshToken }),
                });

                if (!res.ok) {
                    writeStoredSession(null);
                    return null;
                }

                const data = (await res.json()) as RefreshApiResponse;
                if (!data?.accessToken) {
                    writeStoredSession(null);
                    return null;
                }

                const updated: AuthSession = {
                    ...currentSession,
                    accessToken: data.accessToken,
                };
                writeStoredSession(updated);
                return updated.accessToken;
            } catch {
                return null;
            } finally {
                refreshInFlight = null;
            }
        })();
    }

    return refreshInFlight;
}

async function parseErrorResponse(res: Response, path: string): Promise<ApiErrorResponse> {
    try {
        const body = (await res.json()) as Partial<ApiErrorResponse>;
        return {
            timestamp: body.timestamp ?? new Date().toISOString(),
            status: body.status ?? res.status,
            error: body.error ?? res.statusText,
            message: body.message ?? `Falha na requisição (${res.status})`,
            path: body.path ?? path,
            erros: body.erros,
        };
    } catch {
        return {
            timestamp: new Date().toISOString(),
            status: res.status,
            error: res.statusText || 'Error',
            message: `Falha na requisição (${res.status})`,
            path,
        };
    }
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
    body?: BodyInit | object | null;
    auth?: boolean;
    skipRefresh?: boolean;
    responseType?: 'json' | 'blob';
}

function resolveUrl(endpoint: string, query?: Record<string, string | number | boolean | undefined | null>): string {
    const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = new URL(`${getApiBaseUrl()}${normalizedPath}`);

    if (query) {
        for (const [key, value] of Object.entries(query)) {
            if (value !== undefined && value !== null && String(value).trim() !== '') {
                url.searchParams.set(key, String(value));
            }
        }
    }

    return url.toString();
}

export async function apiRequest<T>(
    endpoint: string,
    options: ApiRequestOptions & { query?: Record<string, string | number | boolean | undefined | null> } = {}
): Promise<T> {
    const {
        auth = true,
        skipRefresh = false,
        query,
        body,
        headers: customHeaders,
        responseType = 'json',
        ...rest
    } = options;

    const url = resolveUrl(endpoint, query);
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

    const headers = new Headers(customHeaders);
    if (!headers.has('Accept')) {
        headers.set('Accept', 'application/json');
    }

    if (!isFormData && body !== undefined && body !== null && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    if (auth) {
        const session = readStoredSession();
        if (session?.accessToken && !headers.has('Authorization')) {
            headers.set('Authorization', `Bearer ${session.accessToken}`);
        }
    }

    const serializedBody: BodyInit | undefined =
        body === undefined || body === null
            ? undefined
            : isFormData || typeof body === 'string' || body instanceof Blob || body instanceof URLSearchParams
                ? body
                : JSON.stringify(body);

    let response = await fetch(url, {
        ...rest,
        headers,
        body: serializedBody,
    });

    if (response.status === 401 && auth && !skipRefresh) {
        const newAccessToken = await refreshAccessToken();
        if (newAccessToken) {
            const retryHeaders = new Headers(headers);
            retryHeaders.set('Authorization', `Bearer ${newAccessToken}`);
            response = await fetch(url, {
                ...rest,
                headers: retryHeaders,
                body: serializedBody,
            });
        }
    }

    if (!response.ok) {
        const errorPayload = await parseErrorResponse(response, endpoint);
        throw new ApiClientError(errorPayload);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    if (responseType === 'blob') {
        return (await response.blob()) as T;
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
        return (await response.json()) as T;
    }

    const text = await response.text();
    return text as unknown as T;
}

export const api = {
    get: <T>(
        endpoint: string,
        query?: Record<string, string | number | boolean | undefined | null>,
        options?: Omit<ApiRequestOptions, 'method' | 'body' | 'query'>
    ) => apiRequest<T>(endpoint, { ...options, method: 'GET', query }),

    post: <T>(
        endpoint: string,
        body?: ApiRequestOptions['body'],
        options?: Omit<ApiRequestOptions, 'method' | 'body'>
    ) => apiRequest<T>(endpoint, { ...options, method: 'POST', body }),

    put: <T>(
        endpoint: string,
        body?: ApiRequestOptions['body'],
        options?: Omit<ApiRequestOptions, 'method' | 'body'>
    ) => apiRequest<T>(endpoint, { ...options, method: 'PUT', body }),

    patch: <T>(
        endpoint: string,
        body?: ApiRequestOptions['body'],
        options?: Omit<ApiRequestOptions, 'method' | 'body'>
    ) => apiRequest<T>(endpoint, { ...options, method: 'PATCH', body }),

    delete: <T>(
        endpoint: string,
        options?: Omit<ApiRequestOptions, 'method' | 'body'>
    ) => apiRequest<T>(endpoint, { ...options, method: 'DELETE' }),
};