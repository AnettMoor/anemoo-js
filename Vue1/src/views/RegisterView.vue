<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore, translateErrorMessage } from '@/stores';
import '@/assets/css/register.css';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const firstName = ref('');
const lastName = ref('');
const success = ref(false);

const error = computed(() => translateErrorMessage(authStore.error));

const validationError = ref('');

function validatePasswords(): boolean {
  if (password.value !== confirmPassword.value) {
    validationError.value = 'Passwords do not match';
    return false;
  }
  if (password.value.length < 6) {
    validationError.value = 'Password must be at least 6 characters';
    return false;
  }
  validationError.value = '';
  return true;
}

async function handleRegister() {
  if (!validatePasswords()) {
    return;
  }
  
  const result = await authStore.register({
    email: email.value,
    password: password.value,
    firstName: firstName.value,
    lastName: lastName.value,
  });
  
  if (result) {
    success.value = true;
    // Redirect to login after successful registration
    setTimeout(() => {
      router.push('/login');
    }, 2000);
  }
}
</script>

<template>
  <div class="register-view">
    <div class="register-card">
      <div class="register-header">
        <span class="register-header-icon">✨</span>
        <h1>Create Account</h1>
        <p class="subtitle">Join us and start organizing your tasks</p>
      </div>
      
      <form @submit.prevent="handleRegister">
        <div class="form-row">
          <div class="form-group">
            <label for="firstName">First Name</label>
            <input
              id="firstName"
              v-model="firstName"
              type="text"
              required
              placeholder="First name"
            />
          </div>
          
          <div class="form-group">
            <label for="lastName">Last Name</label>
            <input
              id="lastName"
              v-model="lastName"
              type="text"
              required
              placeholder="Last name"
            />
          </div>
        </div>
        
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
            placeholder="Create a password"
            autocomplete="new-password"
          />
        </div>
        
        <div class="form-group">
          <label for="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            v-model="confirmPassword"
            type="password"
            required
            placeholder="Confirm your password"
            autocomplete="new-password"
          />
        </div>
        
        <div v-if="validationError" class="error-message">
          <span class="error-icon">⚠️</span>
          <span class="error-text">{{ validationError }}</span>
        </div>
        
        <div v-else-if="error" class="error-message">
          <span class="error-icon">⚠️</span>
          <span class="error-text">{{ error }}</span>
        </div>
        
        <div v-if="success" class="success-message">
          ✓ Registration successful! Redirecting to login...
        </div>
        
        <button type="submit" :disabled="authStore.loading" class="btn-primary">
          {{ authStore.loading ? 'Creating account...' : 'Create Account' }}
        </button>
      </form>
      
      <p class="login-link">
        Already have an account? 
        <router-link to="/login">Sign in</router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
/* Component-specific styles moved to src/assets/css/register.css */
</style>
