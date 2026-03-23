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
      <h1>Welcome, {{ authStore.firstName }} {{ authStore.lastName }}!</h1>
      <p>Your todo application is ready.</p>
      
      <nav class="home-nav">
        <router-link to="/tasks" class="nav-card">
          <h3>Tasks</h3>
          <p>Manage your todo tasks</p>
        </router-link>
        
        <router-link to="/categories" class="nav-card">
          <h3>Categories</h3>
          <p>Organize tasks by category</p>
        </router-link>
        
        <router-link to="/priorities" class="nav-card">
          <h3>Priorities</h3>
          <p>Set task priorities</p>
        </router-link>
        
        <router-link to="/list" class="nav-card">
          <h3>List Items</h3>
          <p>Simple checklist items</p>
        </router-link>
      </nav>
      
      <button @click="authStore.logout()" class="logout-btn">Logout</button>
    </div>
    
    <div v-else>
      <h1>Welcome to Todo App</h1>
      <p>Please login to continue</p>
      
      <div class="auth-links">
        <router-link to="/login" class="btn-primary">Login</router-link>
        <router-link to="/register" class="btn-secondary">Register</router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
}

.home h1 {
  margin-bottom: 1rem;
  color: #333;
}

.home p {
  color: #666;
  margin-bottom: 2rem;
}

.home-nav {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin: 2rem 0;
}

.nav-card {
  display: block;
  padding: 1.5rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s, box-shadow 0.2s;
}

.nav-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.nav-card h3 {
  margin: 0 0 0.5rem;
  color: #42b883;
}

.nav-card p {
  margin: 0;
  color: #666;
}

.logout-btn {
  margin-top: 2rem;
  padding: 0.75rem 2rem;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.logout-btn:hover {
  background: #c0392b;
}

.auth-links {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.btn-primary,
.btn-secondary {
  padding: 0.75rem 2rem;
  border-radius: 4px;
  text-decoration: none;
  font-size: 1rem;
}

.btn-primary {
  background: #42b883;
  color: white;
}

.btn-primary:hover {
  background: #359268;
}

.btn-secondary {
  background: #fff;
  color: #42b883;
  border: 2px solid #42b883;
}

.btn-secondary:hover {
  background: #f0fdf4;
}
</style>
