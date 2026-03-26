<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore, translateErrorMessage } from '@/stores';
import '@/assets/css/login.css';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');

const error = computed(() => translateErrorMessage(authStore.error));

async function handleLogin() {
  const success = await authStore.login({
    email: email.value,
    password: password.value,
  });
  
  if (success) {
    // Redirect to requested page or home
    const redirect = route.query.redirect as string || '/';
    router.push(redirect);
  }
}
</script>

<template>
  <div class="login-view">
    <div class="login-card">
      <div class="login-header">
        <span class="login-header-icon">🔐</span>
        <h1>Welcome Back</h1>
        <p class="subtitle">Sign in to continue to your tasks</p>
      </div>
      
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="email">Email Address</label>
          <input
            id="email"
            v-model="email"
            type="email"
            required
            placeholder="Enter your email"
            autocomplete="email"
          />
        </div>
        
        <div class="form-group">
          <label for="password">Password</label>
          <input
            id="password"
            v-model="password"
            type="password"
            required
            placeholder="Enter your password"
            autocomplete="current-password"
          />
        </div>
        
        <div v-if="error" class="error-message">
          <span class="error-icon">⚠️</span>
          <span class="error-text">{{ error }}</span>
        </div>
        
        <button type="submit" :disabled="authStore.loading" class="btn-primary">
          {{ authStore.loading ? 'Signing in...' : 'Sign In' }}
        </button>
      </form>
      
      <p class="register-link">
        Don't have an account? 
        <router-link to="/register">Create one</router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
/* Component-specific styles moved to src/assets/css/login.css */
</style>
