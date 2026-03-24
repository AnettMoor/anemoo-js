<script setup lang="ts">
import { useAuthStore } from '@/stores';
import { useRouter } from 'vue-router';
import { onMounted } from 'vue';
import '@/assets/css/home.css';

const authStore = useAuthStore();
const router = useRouter();

onMounted(() => {
  // Restore session on app mount
  authStore.restoreSession();
});
</script>

<template>
  <div class="home">
    <div v-if="authStore.isAuthenticated">
      <div class="welcome-header">
        <h1>Welcome back, <span class="user-greeting">{{ authStore.firstName }}!</span></h1>
        <p>Your productivity dashboard is ready</p>
      </div>
      
      <nav class="home-nav">
        <router-link to="/tasks" class="nav-card">
          <span class="nav-card-icon">✓</span>
          <h3>Tasks</h3>
          <p>Manage your todo tasks</p>
        </router-link>
        
        <router-link to="/categories" class="nav-card">
          <span class="nav-card-icon">📁</span>
          <h3>Categories</h3>
          <p>Organize tasks by category</p>
        </router-link>
        
        <router-link to="/priorities" class="nav-card">
          <span class="nav-card-icon">⚡</span>
          <h3>Priorities</h3>
          <p>Set task priorities</p>
        </router-link>
      </nav>
      
      <button @click="authStore.logout()" class="logout-btn">Sign Out</button>
    </div>
    
    <div v-else class="auth-welcome">
      <h1>Welcome to Todo App</h1>
      <p>Organize your life, one task at a time</p>
      
      <div class="auth-features">
        <div class="auth-feature">
          <span class="auth-feature-icon">✓</span>
          <span>Track Tasks</span>
        </div>
        <div class="auth-feature">
          <span class="auth-feature-icon">📁</span>
          <span>Categories</span>
        </div>
        <div class="auth-feature">
          <span class="auth-feature-icon">⚡</span>
          <span>Priorities</span>
        </div>
      </div>
      
      <div class="auth-links">
        <router-link to="/login" class="btn-primary">Login</router-link>
        <router-link to="/register" class="btn-secondary">Register</router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Component-specific styles moved to src/assets/css/home.css */
</style>
