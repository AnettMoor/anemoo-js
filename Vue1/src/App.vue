<script setup lang="ts">
import { RouterView } from 'vue-router';
import { useAuthStore } from '@/stores';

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
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --primary-color: #42b883;
  --primary-dark: #359268;
  --primary-light: #a8dcc5;
  --secondary-color: #35495e;
  --danger-color: #e74c3c;
  --danger-dark: #c0392b;
  --success-color: #42b883;
  --warning-color: #f39c12;
  --info-color: #3498db;
  --text-primary: #2c3e50;
  --text-secondary: #606c76;
  --text-muted: #95a5a6;
  --bg-primary: #ffffff;
  --bg-secondary: #f8f9fa;
  --bg-tertiary: #f1f3f5;
  --border-color: #e1e4e8;
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.12);
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --transition-fast: 0.15s ease;
  --transition-normal: 0.25s ease;
}

body {
  font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
  color: var(--text-primary);
  line-height: 1.6;
  min-height: 100vh;
}

#app {
  min-height: 100vh;
}

/* Navigation Styles */
.app-nav {
  display: flex;
  align-items: center;
  padding: 0.75rem 2rem;
  background: linear-gradient(135deg, var(--secondary-color) 0%, #2c3e50 100%);
  box-shadow: var(--shadow-md);
  position: sticky;
  top: 0;
  z-index: 100;
}

.app-nav::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--primary-color), #64d2a0, var(--primary-color));
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: white;
  font-size: 1.25rem;
  font-weight: 600;
  margin-right: 2rem;
}

.nav-brand-icon {
  width: 32px;
  height: 32px;
  background: var(--primary-color);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-links {
  display: flex;
  gap: 0.25rem;
  flex: 1;
}

.app-nav a {
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
  padding: 0.625rem 1rem;
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  font-weight: 500;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.app-nav a:hover {
  color: white;
  background: rgba(255, 255, 255, 0.15);
}

.app-nav a.router-link-active {
  color: white;
  background: rgba(255, 255, 255, 0.2);
}

.nav-icon {
  width: 18px;
  height: 18px;
  opacity: 0.9;
}

.app-nav .logout-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: auto;
  padding: 0.625rem 1.25rem;
  background: rgba(255, 255, 255, 0.15);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 500;
  transition: all var(--transition-fast);
}

.app-nav .logout-btn:hover {
  background: var(--danger-color);
  border-color: var(--danger-color);
}

.app-main {
  min-height: calc(100vh - 60px);
  padding: 2rem;
}

/* Global card style */
.card {
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-color);
}
</style>
