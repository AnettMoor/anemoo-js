<script setup lang="ts">
import { RouterView } from 'vue-router';
import { useAuthStore } from '@/stores';
import '@/assets/css/main.css';

const authStore = useAuthStore();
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
      <button @click="authStore.logout()" class="logout-btn">
        <span>🚪</span> Logout
      </button>
    </nav>
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<style>
/* Global styles moved to src/assets/css/main.css */
</style>
