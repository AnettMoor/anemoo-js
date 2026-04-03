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
const validationError = ref('');

const errorMessage = computed(() => translateErrorMessage(authStore.error));

// Password strength: 0–4
const passwordStrength = computed(() => {
  const p = password.value;
  if (!p) return 0;
  let score = 0;
  if (p.length >= 8) score++;
  if (/[A-Z]/.test(p)) score++;
  if (/[0-9]/.test(p)) score++;
  if (/[^A-Za-z0-9]/.test(p)) score++;
  return score;
});

const strengthLabel = computed(() => {
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return labels[passwordStrength.value] ?? '';
});

const strengthClass = computed(() => {
  const classes = ['', 'strength--weak', 'strength--fair', 'strength--good', 'strength--strong'];
  return classes[passwordStrength.value] ?? '';
});

function validateForm(): boolean {
  validationError.value = '';
  if (!firstName.value.trim()) {
    validationError.value = 'First name is required.';
    return false;
  }
  if (!lastName.value.trim()) {
    validationError.value = 'Last name is required.';
    return false;
  }
  if (password.value.length < 6) {
    validationError.value = 'Password must be at least 6 characters.';
    return false;
  }
  if (password.value !== confirmPassword.value) {
    validationError.value = 'Passwords do not match.';
    return false;
  }
  return true;
}

async function handleRegister() {
  if (!validateForm()) return;

  const result = await authStore.register({
    email: email.value,
    password: password.value,
    firstName: firstName.value.trim(),
    lastName: lastName.value.trim(),
  });

  if (result) {
    success.value = true;
    setTimeout(() => router.push('/login'), 2000);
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

      <form @submit.prevent="handleRegister" novalidate>
        <div class="form-row">
          <div class="form-group">
            <label for="firstName">First Name</label>
            <input
              id="firstName"
              v-model="firstName"
              type="text"
              required
              placeholder="First name"
              :disabled="authStore.loading || success"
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
              :disabled="authStore.loading || success"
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
            placeholder="you@example.com"
            autocomplete="email"
            :disabled="authStore.loading || success"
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
            :disabled="authStore.loading || success"
          />
          <!-- Password strength bar -->
          <div v-if="password" class="strength-bar-wrap">
            <div class="strength-bar">
              <div
                class="strength-fill"
                :class="strengthClass"
                :style="{ width: (passwordStrength / 4 * 100) + '%' }"
              ></div>
            </div>
            <span class="strength-label" :class="strengthClass">{{ strengthLabel }}</span>
          </div>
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
            :disabled="authStore.loading || success"
          />
        </div>

        <Transition name="fade">
          <div v-if="validationError" class="error-banner" role="alert">
            <span class="error-icon">⚠️</span>
            <span>{{ validationError }}</span>
          </div>
          <div v-else-if="errorMessage" class="error-banner" role="alert">
            <span class="error-icon">⚠️</span>
            <span>{{ errorMessage }}</span>
          </div>
        </Transition>

        <Transition name="fade">
          <div v-if="success" class="success-banner">
            ✓ Account created! Redirecting to login…
          </div>
        </Transition>

        <button
          type="submit"
          :disabled="authStore.loading || success"
          class="btn-primary btn-full"
        >
          <span v-if="authStore.loading" class="spinner"></span>
          <span>{{ authStore.loading ? 'Creating account…' : 'Create Account' }}</span>
        </button>
      </form>

      <p class="auth-link">
        Already have an account?
        <router-link to="/login">Sign in</router-link>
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
