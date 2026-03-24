<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const firstName = ref('');
const lastName = ref('');
const error = ref('');
const success = ref(false);

async function handleRegister() {
  error.value = '';
  
  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match';
    return;
  }
  
  if (password.value.length < 6) {
    error.value = 'Password must be at least 6 characters';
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
  } else {
    error.value = authStore.error || 'Registration failed';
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
        
        <div v-if="error" class="error-message">
          {{ error }}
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
.register-view {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 120px);
  padding: 2rem;
}

.register-card {
  background: white;
  padding: 2.5rem;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 480px;
  border: 1px solid #e8e8e8;
}

.register-header {
  text-align: center;
  margin-bottom: 2rem;
}

.register-header-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  display: block;
}

.register-card h1 {
  margin: 0 0 0.5rem;
  text-align: center;
  color: #2c3e50;
  font-size: 1.75rem;
  font-weight: 700;
}

.register-card .subtitle {
  text-align: center;
  color: #7f8c8d;
  font-size: 0.95rem;
}

.form-row {
  display: flex;
  gap: 1rem;
}

.form-row .form-group {
  flex: 1;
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

.success-message {
  color: #42b883;
  margin-bottom: 1.25rem;
  padding: 0.875rem;
  background: #f0fdf4;
  border-radius: 8px;
  font-size: 0.9rem;
  border: 1px solid #bbf7d0;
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

.login-link {
  margin-top: 1.5rem;
  text-align: center;
  color: #7f8c8d;
  font-size: 0.95rem;
}

.login-link a {
  color: #42b883;
  text-decoration: none;
  font-weight: 600;
}

.login-link a:hover {
  text-decoration: underline;
}
</style>
