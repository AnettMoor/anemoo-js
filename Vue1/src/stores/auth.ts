import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/services';
import type { Login, Register, JwtResponse, RefreshTokenModel } from '@/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Returns true if the JWT is expired or unparseable. */
function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return true;
    const part = parts[1];
    if (!part) return true;
    const payload = JSON.parse(atob(part));
    // exp is in seconds; Date.now() is in milliseconds
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

/**
 * Translate technical API error messages into user-friendly messages.
 * If no mapping is found the original message is returned so real backend
 * validation errors (e.g. password complexity rules) are visible to the user.
 */
export function translateErrorMessage(error: string | null): string {
  if (!error) return '';

  // Unwrap array format from API: ["message"]
  let msg = error;
  try {
    const parsed = JSON.parse(error);
    if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'string') {
      msg = parsed[0];
    }
  } catch {
    // Not JSON — use as-is
  }

  if (!msg) return 'Something went wrong. Please try again.';

  // Map well-known technical messages to friendlier wording
  const errorMap: Record<string, string> = {
    'User/Password problem!': 'Invalid email or password. Please check your credentials and try again.',
    'User not found': 'No account found with this email address.',
    'Invalid credentials': 'The email or password you entered is incorrect.',
    'Account disabled': 'This account has been disabled. Please contact support.',
    'Account locked': 'Your account has been locked due to too many failed attempts. Please try again later.',
    'Email already exists': 'An account with this email already exists.',
    'Password too short': 'Password must be at least 8 characters long.',
    'Invalid email format': 'Please enter a valid email address.',
  };

  for (const [key, friendly] of Object.entries(errorMap)) {
    if (msg.toLowerCase().includes(key.toLowerCase())) {
      return friendly;
    }
  }

  // Return the real message — it may contain useful backend validation info
  return msg;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<JwtResponse | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters, auto recalculate when underlying state changes
  // without isauth getter, we would have to check token validity manually in each component that needs to know if user is logged in
  const isAuthenticated = computed(() => {
    //user is authenticated when user exists + has a token and token is not expired
    if (!user.value?.token) return false;
    return !isTokenExpired(user.value.token);
  });
  const firstName = computed(() => user.value?.firstName ?? '');
  const lastName = computed(() => user.value?.lastName ?? '');
  const email = computed(() => user.value?.email ?? '');

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  async function login(credentials: Login): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      const response = await api.login(credentials); //make http request to backend

      //set pinia reactive ref
      user.value = response;

      //if backend returns success, save response to localstorage
      localStorage.setItem('jwt_token', response.token);
      localStorage.setItem('refresh_token', response.refreshToken);
      localStorage.setItem('firstName', response.firstName);
      localStorage.setItem('lastName', response.lastName);
      // Prefer the email returned by the server; fall back to what the user typed
      localStorage.setItem('email', response.email ?? credentials.email);

      return true;

      //persist all auth data to localstorage so the session survives page reloads
    } catch (e) {
      //on failure, set error message for the user
      error.value = e instanceof Error ? e.message : 'Login failed';
      return false;
    } finally { //always set loading to false at the end
      loading.value = false;
    }
  }

  async function register(data: Register): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      await api.register(data);
      return true;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Registration failed';
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function refreshToken(): Promise<boolean> {
    const jwt = localStorage.getItem('jwt_token');
    const storedRefreshToken = localStorage.getItem('refresh_token');

    if (!jwt || !storedRefreshToken) return false;

    try {
      const model: RefreshTokenModel = { jwt, refreshToken: storedRefreshToken };
      const response = await api.refreshToken(model);
      
      //success
      user.value = response;
      localStorage.setItem('jwt_token', response.token);
      localStorage.setItem('refresh_token', response.refreshToken);

      return true;

      //failure
    } catch {
      logout();
      return false;
    }
  }

  function logout(): void {
    user.value = null;
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('firstName');
    localStorage.removeItem('lastName');
    localStorage.removeItem('email');
  }

  /**
   * Restore the session from localStorage on page load.
   * If the JWT is expired but a refresh token exists, attempt a silent refresh
   * so the user is not unnecessarily logged out.
   */
  async function restoreSession(): Promise<void> {
    const token = localStorage.getItem('jwt_token');
    const storedRefreshToken = localStorage.getItem('refresh_token');

    if (!token || !storedRefreshToken) return;

    if (!isTokenExpired(token)) {
      // Token is still valid — restore immediately
      user.value = {
        token,
        refreshToken: storedRefreshToken,
        firstName: localStorage.getItem('firstName') ?? '',
        lastName: localStorage.getItem('lastName') ?? '',
        email: localStorage.getItem('email') ?? '',
      };
    } else {
      // Token expired — try a silent refresh before giving up
      await refreshToken();
    }
  }

  return {
    // State
    user,
    loading,
    error,
    // Getters
    isAuthenticated,
    firstName,
    lastName,
    email,
    // Actions
    login,
    register,
    refreshToken,
    logout,
    restoreSession,
  };
});
