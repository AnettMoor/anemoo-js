<script setup lang="ts">
import { RouterView } from 'vue-router';
import { useAuthStore } from '@/stores';
import { onMounted } from 'vue';

const authStore = useAuthStore();

onMounted(() => {
  // Restore session on app mount
  authStore.restoreSession();
});
</script>

<template>
  <div id="app">
    <nav v-if="authStore.isAuthenticated" class="app-nav">
      <router-link to="/">Home</router-link>
      <router-link to="/tasks">Tasks</router-link>
      <router-link to="/categories">Categories</router-link>
      <router-link to="/priorities">Priorities</router-link>
      <router-link to="/list">List Items</router-link>
      <button @click="authStore.logout()" class="logout-btn">Logout</button>
    </nav>
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: #f5f5f5;
  color: #333;
  line-height: 1.6;
}

#app {
  min-height: 100vh;
}

.app-nav {
  display: flex;
  gap: 1rem;
  padding: 1rem 2rem;
  background: #42b883;
  align-items: center;
}

.app-nav a {
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  transition: background 0.2s;
}

.app-nav a:hover,
.app-nav a.router-link-active {
  background: rgba(255, 255, 255, 0.2);
}

.app-nav .logout-btn {
  margin-left: auto;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.app-nav .logout-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.app-main {
  min-height: calc(100vh - 60px);
}
</style>
