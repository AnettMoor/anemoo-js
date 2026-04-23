import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores';

import HomeView from '@/views/HomeView.vue';
import LoginView from '@/views/LoginView.vue';
import RegisterView from '@/views/RegisterView.vue';
import TasksView from '@/views/TasksView.vue';
import CategoriesView from '@/views/CategoriesView.vue';
import PrioritiesView from '@/views/PrioritiesView.vue';

const router = createRouter({
  //create vue router history, a mechanism that keeps track of the navigation history and allows us to navigate back and forth between pages
  //base url: If you deployed at /my-app/, navigating to the tasks route would produce the URL https://example.com/my-app/tasks rather than just https://example.com/tasks.
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [ //an array of objects, Array<RouteObject>
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: true },
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { guest: true },
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { guest: true },
    },
    {
      path: '/tasks',
      name: 'tasks',
      component: TasksView,
      meta: { requiresAuth: true },
    },
    {
      path: '/categories',
      name: 'categories',
      component: CategoriesView,
      meta: { requiresAuth: true },
    },
    {
      path: '/priorities',
      name: 'priorities',
      component: PrioritiesView,
      meta: { requiresAuth: true },
    },
  ],
});

// Navigation guard — runs before every route change
router.beforeEach((to) => {
  const authStore = useAuthStore();

  // Protected route: redirect unauthenticated users to login
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }

  // Guest-only route: redirect authenticated users to home
  if (to.meta.guest && authStore.isAuthenticated) {
    return { name: 'home' };
  }

  return true;
});

export default router;

