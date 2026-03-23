import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores';

// Route views (to be created)
import HomeView from '@/views/HomeView.vue';
import LoginView from '@/views/LoginView.vue';
import RegisterView from '@/views/RegisterView.vue';
import TasksView from '@/views/TasksView.vue';
import CategoriesView from '@/views/CategoriesView.vue';
import PrioritiesView from '@/views/PrioritiesView.vue';
import ListItemsView from '@/views/ListItemsView.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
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
    {
      path: '/list',
      name: 'list',
      component: ListItemsView,
      meta: { requiresAuth: true },
    },
  ],
});

// Navigation guard for authentication
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  
  // Check if route requires authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    // Redirect to login with return URL
    next({ name: 'login', query: { redirect: to.fullPath } });
    return;
  }
  
  // Redirect authenticated users away from guest-only pages (login/register)
  if (to.meta.guest && authStore.isAuthenticated) {
    next({ name: 'home' });
    return;
  }
  
  next();
});

export default router;
