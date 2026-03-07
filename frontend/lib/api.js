const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const ALLOW_PUBLIC_SIGNUP = process.env.NEXT_PUBLIC_ALLOW_PUBLIC_SIGNUP !== 'false';
const APP_ENVIRONMENT = process.env.NEXT_PUBLIC_APP_ENVIRONMENT || 'development';

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export function shouldShowTestAccounts() {
  if (APP_ENVIRONMENT === 'production') {
    return false;
  }

  return process.env.NEXT_PUBLIC_SHOW_DEMO_CREDENTIALS !== 'false';
}

export function allowPublicSignup() {
  return ALLOW_PUBLIC_SIGNUP;
}

export function getAppEnvironment() {
  return APP_ENVIRONMENT;
}

export function getStoredToken() {
  if (typeof window === 'undefined') {
    return '';
  }
  return window.localStorage.getItem('bidflux_media_token') || '';
}

export function setStoredToken(token) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('bidflux_media_token', token);
  }
}

export function clearStoredToken() {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('bidflux_media_token');
  }
}

export async function apiRequest(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const token = options.token || getStoredToken();
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof payload === 'string' ? payload : payload.message || 'Request failed.';
    const error = new Error(message);
    error.requestId = typeof payload === 'string' ? null : payload.requestId || null;
    throw error;
  }

  return payload;
}

