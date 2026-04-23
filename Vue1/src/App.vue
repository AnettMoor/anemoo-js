<script setup lang="ts">
import { ref, provide } from 'vue';
import { RouterView, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores';
import AppToast from '@/components/AppToast.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import type { ComponentPublicInstance } from 'vue';
import '@/assets/css/main.css';

const authStore = useAuthStore();
const router = useRouter();

// Refs to child component instances so parent can call their exposed methods
// Create a reactive variable called toastRef that will eventually hold a reference to an AppToast component instance (or null if not yet mounted). 
// <typeof AppToast> = get type of component constructor, InstanceType<> = get type of component instance created by that constructor (value space vs type space)
const toastRef = ref<InstanceType<typeof AppToast> | null>(null);
const confirmRef = ref<InstanceType<typeof ConfirmDialog> | null>(null);

// Provide toast and confirm to all descendant components
// share data or functions from a parent component to any child (no matter how deep)—without passing props manually through every level.
provide('toast', {
  show: (message: string, type?: 'success' | 'error' | 'info' | 'warning', duration?: number) =>
    toastRef.value?.show(message, type, duration),
});
provide('confirm', (opts: Parameters<InstanceType<typeof ConfirmDialog>['confirm']>[0]) =>
  confirmRef.value?.confirm(opts) ?? Promise.resolve(false),
);

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};

// Mobile nav toggle
const mobileNavOpen = ref(false);
//function bcs vue @click expects a function reference
const toggleMobileNav = () => { mobileNavOpen.value = !mobileNavOpen.value; };
const closeMobileNav = () => { mobileNavOpen.value = false; };
</script>

<template>
  <div id="app">
    <!-- Top navigation bar (only shown when authenticated) -->
    <nav v-if="authStore.isAuthenticated" class="app-nav">
      <div class="nav-brand">
        <div class="nav-brand-icon">📋</div>
        <span>TodoApp</span>
      </div>

      <!-- Desktop links -->
      <div class="nav-links">
        <router-link to="/" @click="closeMobileNav">
          <span class="nav-icon">🏠</span> Home
        </router-link>
        <router-link to="/tasks" @click="closeMobileNav">
          <span class="nav-icon">✓</span> Tasks
        </router-link>
        <router-link to="/categories" @click="closeMobileNav">
          <span class="nav-icon">📁</span> Categories
        </router-link>
        <router-link to="/priorities" @click="closeMobileNav">
          <span class="nav-icon">⚡</span> Priorities
        </router-link>
      </div>

      <div class="nav-user-info">
        <span v-if="authStore.firstName" class="user-name">
          👤 {{ authStore.firstName }} {{ authStore.lastName }}
        </span>
        <button @click="handleLogout" class="logout-btn">
          <span>🚪</span> Logout
        </button>
      </div>

      <!-- Mobile hamburger -->
      <button class="nav-hamburger" @click="toggleMobileNav" aria-label="Toggle navigation">
        <span></span><span></span><span></span>
      </button>
    </nav>

    <!-- Mobile nav drawer -->
    <div
      v-if="authStore.isAuthenticated && mobileNavOpen"
      class="mobile-nav-overlay"
      @click="closeMobileNav"
    >
      <div class="mobile-nav" @click.stop>
        <router-link to="/" @click="closeMobileNav">🏠 Home</router-link>
        <router-link to="/tasks" @click="closeMobileNav">✓ Tasks</router-link>
        <router-link to="/categories" @click="closeMobileNav">📁 Categories</router-link>
        <router-link to="/priorities" @click="closeMobileNav">⚡ Priorities</router-link>
        <button @click="handleLogout" class="mobile-logout-btn">🚪 Logout</button>
      </div>
    </div>

    <!-- THIS IS WHERE CURRENTLY MATCHED COMPONENT GETS RENDERED BASED ON ROUTE -->
    <main class="app-main">
      <RouterView />
    </main>

    <!-- Global toast notifications -->
    <!-- Use template refs, to get references to child component instances -->
    <!-- ref= ALLOW PARENT TO CALL METHODS ON CHILD COMPONENT -->
    <AppToast ref="toastRef" />

    <!-- Global confirm dialog -->
    <ConfirmDialog ref="confirmRef" />
  </div>
</template>

<style>
/* Global styles in src/assets/css/main.css */
</style>
