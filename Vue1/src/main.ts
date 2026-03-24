import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { useAuthStore } from '@/stores';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);

// IMPORTANT: Restore authentication session BEFORE installing the router
// This ensures the auth state is available when navigation guards run
const authStore = useAuthStore();
authStore.restoreSession();

app.use(router);

app.mount('#app');
