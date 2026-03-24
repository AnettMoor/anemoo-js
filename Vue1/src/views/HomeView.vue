<script setup lang="ts">
import { useAuthStore } from '@/stores';
import { useRouter } from 'vue-router';
import { onMounted } from 'vue';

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
.home {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
}

/* Welcome Header */
.welcome-header {
  margin-bottom: 3rem;
}

.welcome-header h1 {
  font-size: 2.5rem;
  margin-bottom: 0.75rem;
  color: var(--secondary-color, #35495e);
  font-weight: 700;
}

.welcome-header .user-greeting {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: linear-gradient(135deg, #42b883 0%, #359268 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.welcome-header p {
  color: #666;
  font-size: 1.1rem;
  margin-top: 0.5rem;
}

/* Navigation Cards */
.home-nav {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
  margin: 2rem 0;
}

.nav-card {
  display: block;
  padding: 2rem 1.5rem;
  border: none;
  border-radius: 16px;
  text-decoration: none;
  color: inherit;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #e8e8e8;
  position: relative;
  overflow: hidden;
}

.nav-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #42b883, #64d2a0);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.3s ease;
}

.nav-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 32px rgba(66, 184, 131, 0.2);
  border-color: #42b883;
}

.nav-card:hover::before {
  transform: scaleX(1);
}

.nav-card-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  display: block;
}

.nav-card h3 {
  margin: 0 0 0.5rem;
  color: #2c3e50;
  font-size: 1.25rem;
  font-weight: 600;
}

.nav-card p {
  margin: 0;
  color: #7f8c8d;
  font-size: 0.95rem;
}

/* Logout Button */
.logout-btn {
  margin-top: 2.5rem;
  padding: 0.875rem 2.5rem;
  background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(231, 76, 60, 0.3);
}

.logout-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(231, 76, 60, 0.4);
}

/* Auth State - Not Logged In */
.auth-welcome {
  background: white;
  padding: 3rem;
  border-radius: 20px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
  max-width: 500px;
  margin: 0 auto;
}

.auth-welcome h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  color: #2c3e50;
}

.auth-welcome > p {
  color: #7f8c8d;
  margin-bottom: 2rem;
  font-size: 1.1rem;
}

.auth-features {
  display: flex;
  justify-content: center;
  gap: 2rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.auth-feature {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: #606c76;
}

.auth-feature-icon {
  font-size: 1.5rem;
}

.auth-links {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-primary,
.btn-secondary {
  padding: 0.875rem 2rem;
  border-radius: 8px;
  text-decoration: none;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #42b883 0%, #359268 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(66, 184, 131, 0.3);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(66, 184, 131, 0.4);
}

.btn-secondary {
  background: white;
  color: #42b883;
  border: 2px solid #42b883;
}

.btn-secondary:hover {
  background: #f0fdf4;
  transform: translateY(-2px);
}
</style>
