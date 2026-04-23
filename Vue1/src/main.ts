import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { useAuthStore, initializeApiService } from '@/stores';

const app = createApp(App); //creates vue app instance in memory, nothing is rendered yet
const pinia = createPinia();

app.use(pinia); //register plugins on in-memory vue app instance

// Initialize API service with token refresh callback BEFORE restoring session
initializeApiService();

// Restore authentication session (may perform a silent token refresh) BEFORE, async
// installing the router so navigation guards see the correct auth state.
const authStore = useAuthStore();
await authStore.restoreSession();

app.use(router);
//finally, render everything
//render yourself into a DOM element found by css #app
app.mount('#app'); //attach the app to the DOM after restoring session and installing router
