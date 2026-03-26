import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/services'; //api service instance for making http requests (login,register etc)
//import typescript definitions for type safety
import type { Login, Register, JwtResponse, RefreshTokenModel } from '@/types';

// Helper to check if token is expired
function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return true;
    const part = parts[1];
    if (!part) return true;
    const payload = JSON.parse(atob(part));
    // exp is in seconds, Date.now() is in milliseconds
    return payload.exp * 1000 < Date.now();
  } catch {
    return true; // If we can't parse, consider it expired
  }
}

/**
 * Translate technical API error messages into user-friendly messages
 */
export function translateErrorMessage(error: string | null): string {
  if (!error) return '';
  
  // Handle array format from API: ["message"]
  try {
    const parsed = JSON.parse(error);
    if (Array.isArray(parsed) && parsed.length > 0) {
      error = parsed[0];
    }
  } catch {
    // Not JSON, use as-is
  }
  
  // Map technical messages to user-friendly ones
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
  
  // Check for partial matches
  if (!error) return 'Something went wrong. Please try again or contact support if the problem persists.';
  for (const [key, friendly] of Object.entries(errorMap)) {
    if (error.toLowerCase().includes(key.toLowerCase())) {
      return friendly;
    }
  }
  
  // Default fallback - still user-friendly but generic
  return 'Something went wrong. Please try again or contact support if the problem persists.';
}

//create and export pinia store named auth
export const useAuthStore = defineStore('auth', () => {
  //STATE
  //authenticated user (null if logged out)
  const user = ref<JwtResponse | null>(null); //current
  //state for async operations
  const loading = ref(false);
  //message (null if no error)
  const error = ref<string | null>(null);

  //GETTERS
  const isAuthenticated = computed(() => {
    if (!user.value?.token) return false;
    // Also check if token is not expired
    return !isTokenExpired(user.value.token);
  }); //true if user has valid token
  const firstName = computed(() => user.value?.firstName ?? ''); //users first name or empty
  const lastName = computed(() => user.value?.lastName ?? ''); //users last name or empty
  const email = computed(() => user.value?.email ?? ''); //users email or empty

  //ACTIONS
  //accept login credentials, clear previous errors
  async function login(credentials: Login): Promise<boolean> {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await api.login(credentials);
      user.value = response;
      
      // Store JWT and refresh tokens tokens in localStorage
      localStorage.setItem('jwt_token', response.token);
      localStorage.setItem('refresh_token', response.refreshToken);
      localStorage.setItem('firstName', response.firstName);
      localStorage.setItem('lastName', response.lastName);
      // Store the email used for login
      localStorage.setItem('email', credentials.email);
      
      return true;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Login failed';
      return false;
    } finally {
      loading.value = false;
    }
  }

  //accepts registration data, calls api register endpoint
  async function register(data: Register): Promise<boolean> {
    loading.value = true;
    error.value = null;
    
    try {
      await api.register(data);
      return true; //sucess
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Registration failed';
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function refreshToken(): Promise<boolean> {
    //retrieves tokens from localstorage
    const jwt = localStorage.getItem('jwt_token');
    const refreshToken = localStorage.getItem('refresh_token');
    
    if (!jwt || !refreshToken) {
      return false;
    }
    
    try {
      //all api to refresh jwt token
      const model: RefreshTokenModel = {
        jwt,
        refreshToken,
      };
      
      const response = await api.refreshToken(model);
      user.value = response;
      
      localStorage.setItem('jwt_token', response.token);
      localStorage.setItem('refresh_token', response.refreshToken);
      
      return true;
    } catch (e) {
      logout();
      return false;
    }
  }

  //clear user state, remove tokens from localstorage
  function logout(): void {
    user.value = null;
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('firstName');
    localStorage.removeItem('lastName');
    localStorage.removeItem('email');
  }

  function restoreSession(): void {
    //check if tokens exist in localstorage on page load
    const token = localStorage.getItem('jwt_token');
    const refreshToken = localStorage.getItem('refresh_token');
    
    //if tokens found = restore user session
    if (token && refreshToken) {
      // Check if token is not expired before restoring
      if (!isTokenExpired(token)) {
        user.value = {
          token,
          refreshToken,
          firstName: localStorage.getItem('firstName') || '',
          lastName: localStorage.getItem('lastName') || '',
          email: localStorage.getItem('email') || '',
        };
      } else {
        // Token expired, clear it
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('refresh_token');
      }
    }
  }

  // expose state, getters, actions for use in Vue components.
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
