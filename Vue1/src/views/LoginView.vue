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

//computed - authstore.error is a reactive ref that changes over time, makes errormsg auto reevaluate whenever authstore.error changes
const errorMessage = computed(() => translateErrorMessage(authStore.error));

async function handleLogin() {
  const success = await authStore.login({
    email: email.value,
    password: password.value,
  });

  if (success) {
    const redirect = (route.query.redirect as string) || '/';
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

      <form @submit.prevent="handleLogin" novalidate>
        <div class="form-group">
          <label for="email">Email Address</label>
          <input
            id="email"
            v-model="email"
            type="email"
            required
            placeholder="you@example.com"
            autocomplete="email"
            :disabled="authStore.loading"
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
            :disabled="authStore.loading"
          />
        </div>

        <Transition name="fade">
          <div v-if="errorMessage" class="error-banner" role="alert">
            <span class="error-icon">⚠️</span>
            <span>{{ errorMessage }}</span>
          </div>
        </Transition>

        <button type="submit" :disabled="authStore.loading" class="btn-primary btn-full">
          <span v-if="authStore.loading" class="spinner"></span>
          <span>{{ authStore.loading ? 'Signing in…' : 'Sign In' }}</span>
        </button>
      </form>

      <p class="auth-link">
        Don't have an account?
        <router-link to="/register">Create one</router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
