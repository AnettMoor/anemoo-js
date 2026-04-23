<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores';
import { useTaskStore } from '@/stores';
import '@/assets/css/home.css';

const authStore = useAuthStore();
const taskStore = useTaskStore();

// Load task stats for the dashboard
onMounted(async () => {
  if (authStore.isAuthenticated) {
    await taskStore.initialize();
  }
});

//always automatically derived from stores data, whenever value changes vue re-evaluates the fn and updates counts!!
//teistest taskidest kokku arvutatud muutuv väärtus
//kui oleks lis ref siis väärtused loetakse 1x loomise ajal või nt kui keegi muudaks len=5, kui keegi lisab taski siis counti ei uuendata automaatselt, siis oleks väärtused staatilised
const totalTasks = computed(() => taskStore.tasks.length);
const completedTasks = computed(() => taskStore.completedTasks.length);
const pendingTasks = computed(() => taskStore.pendingTasks.length);
const totalCategories = computed(() => taskStore.categories.length);
const totalPriorities = computed(() => taskStore.priorities.length);

const completionPercent = computed(() => {
  if (totalTasks.value === 0) return 0;
  return Math.round((completedTasks.value / totalTasks.value) * 100);
});
</script>

<template>
  <div class="home">
    <!-- Authenticated: Dashboard -->
    <div v-if="authStore.isAuthenticated" class="dashboard">
      <div class="dashboard-header">
        <div>
          <h1>Welcome back, {{ authStore.firstName }}! 👋</h1>
          <p class="dashboard-subtitle">Here's an overview of your tasks</p>
        </div>
      </div>

      <!-- Stats row -->
      <div class="stats-grid">
        <div class="stat-card stat-card--total">
          <div class="stat-icon">📋</div>
          <div class="stat-body">
            <div class="stat-value">{{ totalTasks }}</div>
            <div class="stat-label">Total Tasks</div>
          </div>
        </div>
        <div class="stat-card stat-card--pending">
          <div class="stat-icon">⏳</div>
          <div class="stat-body">
            <div class="stat-value">{{ pendingTasks }}</div>
            <div class="stat-label">Pending</div>
          </div>
        </div>
        <div class="stat-card stat-card--done">
          <div class="stat-icon">✅</div>
          <div class="stat-body">
            <div class="stat-value">{{ completedTasks }}</div>
            <div class="stat-label">Completed</div>
          </div>
        </div>
        <div class="stat-card stat-card--categories">
          <div class="stat-icon">📁</div>
          <div class="stat-body">
            <div class="stat-value">{{ totalCategories }}</div>
            <div class="stat-label">Categories</div>
          </div>
        </div>
      </div>

      <!-- Progress bar -->
      <div v-if="totalTasks > 0" class="progress-section">
        <div class="progress-header">
          <span>Overall Progress</span>
          <span class="progress-pct">{{ completionPercent }}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: completionPercent + '%' }"></div>
        </div>
      </div>

      <!-- Quick navigation cards -->
      <div class="quick-nav">
        <h2>Quick Access</h2>
        <div class="nav-cards">
          <router-link to="/tasks" class="nav-card">
            <span class="nav-card-icon">✓</span>
            <div class="nav-card-body">
              <h3>Tasks</h3>
              <p>Manage your todo tasks</p>
            </div>
            <span class="nav-card-arrow">→</span>
          </router-link>

          <router-link to="/categories" class="nav-card">
            <span class="nav-card-icon">📁</span>
            <div class="nav-card-body">
              <h3>Categories</h3>
              <p>Organize tasks by category</p>
            </div>
            <span class="nav-card-arrow">→</span>
          </router-link>

          <router-link to="/priorities" class="nav-card">
            <span class="nav-card-icon">⚡</span>
            <div class="nav-card-body">
              <h3>Priorities</h3>
              <p>Set task priorities</p>
            </div>
            <span class="nav-card-arrow">→</span>
          </router-link>
        </div>
      </div>
    </div>

    <!-- Not authenticated: landing page -->
    <div v-else class="landing">
      <div class="landing-card">
        <div class="landing-icon">📋</div>
        <h1>Welcome to TodoApp</h1>
        <p>Organize your life, one task at a time</p>

        <div class="landing-features">
          <div class="landing-feature">
            <span>✓</span>
            <span>Track Tasks</span>
          </div>
          <div class="landing-feature">
            <span>📁</span>
            <span>Categories</span>
          </div>
          <div class="landing-feature">
            <span>⚡</span>
            <span>Priorities</span>
          </div>
        </div>

        <div class="landing-actions">
          <router-link to="/login" class="btn-primary">Sign In</router-link>
          <router-link to="/register" class="btn-secondary">Create Account</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Component-specific styles in src/assets/css/home.css */
</style>
