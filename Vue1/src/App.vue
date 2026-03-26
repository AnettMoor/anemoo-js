<script setup lang="ts">
import { RouterView, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores';
import '@/assets/css/main.css';

const authStore = useAuthStore();
const router = useRouter();

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};
</script>

<template>
  <div id="app">
    <nav v-if="authStore.isAuthenticated" class="app-nav">
      <div class="nav-brand">
        <div class="nav-brand-icon">📋</div>
        <span>TodoApp</span>
      </div>
      <div class="nav-links">
        <router-link to="/">
          <span class="nav-icon">🏠</span> Home
        </router-link>
        <router-link to="/tasks">
          <span class="nav-icon">✓</span> Tasks
        </router-link>
        <router-link to="/categories">
          <span class="nav-icon">📁</span> Categories
        </router-link>
        <router-link to="/priorities">
          <span class="nav-icon">⚡</span> Priorities
        </router-link>
      </div>
      <div class="nav-user-info">
        <span v-if="authStore.firstName" class="user-name">👤 {{ authStore.firstName }} {{ authStore.lastName }}</span>
        <button @click="handleLogout" class="logout-btn">
          <span>🚪</span> Logout
        </button>
      </div>
    </nav>
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<style>
/* Global styles moved to src/assets/css/main.css */
</style>
