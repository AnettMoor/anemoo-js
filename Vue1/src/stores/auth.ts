import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/services';
import type { Login, Register, JwtResponse, RefreshTokenModel } from '@/types';

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<JwtResponse | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const isAuthenticated = computed(() => !!user.value?.token);
  const firstName = computed(() => user.value?.firstName ?? '');
  const lastName = computed(() => user.value?.lastName ?? '');

  // Actions
  async function login(credentials: Login): Promise<boolean> {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await api.login(credentials);
      user.value = response;
      
      // Store tokens in localStorage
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
    const refreshToken = localStorage.getItem('refresh_token');
    
    if (!jwt || !refreshToken) {
      return false;
    }
    
    try {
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

  function logout(): void {
    user.value = null;
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('refresh_token');
  }

  function restoreSession(): void {
    const token = localStorage.getItem('jwt_token');
    const refreshToken = localStorage.getItem('refresh_token');
    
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
