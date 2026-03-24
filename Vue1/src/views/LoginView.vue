<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const error = ref('');

async function handleLogin() {
  error.value = '';
  
  const success = await authStore.login({
    email: email.value,
    password: password.value,
  });
  
  if (success) {
    // Redirect to requested page or home
    const redirect = route.query.redirect as string || '/';
    router.push(redirect);
  } else {
    error.value = authStore.error || 'Login failed';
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
          {{ error }}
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
.login-view {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 120px);
  padding: 2rem;
}

.login-card {
  background: white;
  padding: 2.5rem;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 420px;
  border: 1px solid #e8e8e8;
}

.login-header {
  text-align: center;
  margin-bottom: 2rem;
}

.login-header-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  display: block;
}

.login-card h1 {
  margin: 0 0 0.5rem;
  text-align: center;
  color: #2c3e50;
  font-size: 1.75rem;
  font-weight: 700;
}

.login-card .subtitle {
  text-align: center;
  color: #7f8c8d;
  font-size: 0.95rem;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #4a5568;
  font-weight: 600;
  font-size: 0.9rem;
}

.form-group input {
  width: 100%;
  padding: 0.875rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s ease;
  background: #f8fafc;
}

.form-group input:focus {
  outline: none;
  border-color: #42b883;
  background: white;
  box-shadow: 0 0 0 3px rgba(66, 184, 131, 0.15);
}

.error-message {
  color: #e74c3c;
  margin-bottom: 1.25rem;
  padding: 0.875rem;
  background: #fef2f2;
  border-radius: 8px;
  font-size: 0.9rem;
  border: 1px solid #fecaca;
}

.btn-primary {
  width: 100%;
  padding: 1rem;
  background: linear-gradient(135deg, #42b883 0%, #359268 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(66, 184, 131, 0.3);
  margin-top: 0.5rem;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(66, 184, 131, 0.4);
}

.btn-primary:disabled {
  background: #a8dcc5;
  cursor: not-allowed;
  box-shadow: none;
}

.register-link {
  margin-top: 1.5rem;
  text-align: center;
  color: #7f8c8d;
  font-size: 0.95rem;
}

.register-link a {
  color: #42b883;
  text-decoration: none;
  font-weight: 600;
}

.register-link a:hover {
  text-decoration: underline;
}
</style>
