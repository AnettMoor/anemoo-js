// Re-export all stores
export { useAuthStore, translateErrorMessage } from './auth';
export { useTaskStore } from './tasks';

// Initialize API service with auth store callback
import { api } from '@/services';
import { useAuthStore } from './auth';

// This function should be called once when the app starts (e.g., in main.ts)
export function initializeApiService(): void {
  const authStore = useAuthStore();
  
  // Set the refresh token callback in the API service
  //refresh expired tokens
  api.setRefreshTokenCallback(async () => {
    return authStore.refreshToken();
  });
}
