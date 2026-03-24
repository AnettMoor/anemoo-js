import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/services'; //api service instance for making http requests (login,register etc)
//import typescript definitions for type safety
import type { Login, Register, JwtResponse, RefreshTokenModel } from '@/types';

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
  const isAuthenticated = computed(() => !!user.value?.token); //true if user has token
  const firstName = computed(() => user.value?.firstName ?? ''); //users first name or empty
  const lastName = computed(() => user.value?.lastName ?? ''); //users last name or empty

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
  }

  function restoreSession(): void {
    //check if tokens exist in localstorage on page load
    const token = localStorage.getItem('jwt_token');
    const refreshToken = localStorage.getItem('refresh_token');
    
    //if tokens found = restore user session
    if (token && refreshToken) {
      // For simplicity, we just check if token exists
      // In production, you'd validate/decode the JWT
      user.value = {
        token,
        refreshToken,
        firstName: localStorage.getItem('firstName') || '',
        lastName: localStorage.getItem('lastName') || '',
      };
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
    // Actions
    login,
    register,
    refreshToken,
    logout,
    restoreSession,
  };
});
