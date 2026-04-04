import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { useAuthStore, initializeApiService } from '@/stores';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);

// Initialize API service with token refresh callback BEFORE restoring session
initializeApiService();

// Restore authentication session (may perform a silent token refresh) BEFORE, async
// installing the router so navigation guards see the correct auth state.
const authStore = useAuthStore();
await authStore.restoreSession();

app.use(router);
app.mount('#app');
