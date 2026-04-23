<script setup lang="ts">
import { ref, onMounted, inject } from 'vue';
import { useTaskStore } from '@/stores';
import type { TodoCategory } from '@/types';
import '@/assets/css/categories.css';

const taskStore = useTaskStore();

// CategoriesView is rendered inside <RouterView />, so there's no direct parent-child prop relationship with App.vue.
//provide/inject lets any decendant (no matter how deeply nested) access the toast service
//without needing to pass props down through multiple layers of components.
const toast = inject<{ show: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void }>('toast');
const confirmDialog = inject<(opts: { title?: string; message: string; confirmLabel?: string; danger?: boolean }) => Promise<boolean>>('confirm');

// New category form
const showForm = ref(false);
const newCategoryName = ref('');
const newCategoryTag = ref('');
const formError = ref('');

// Edit state
const editingCategoryId = ref<string | null>(null);
const editCategoryName = ref('');
const editCategoryTag = ref('');
const editError = ref('');

onMounted(async () => {
  //dont consider onmounted callback as finished until initialize has completed all fetches
  //show spinner, ui still responsive, user can cancel or interact with other parts of the app while waiting
  await taskStore.initialize();
});

// ── Create ──────────────────────────────────────────────────────────────────

async function handleCreateCategory() {
  formError.value = '';
  if (!newCategoryName.value.trim()) {
    formError.value = 'Category name is required.';
    return;
  }

  const result = await taskStore.createCategory({
    id: crypto.randomUUID(),
    categoryName: newCategoryName.value.trim(),
    categorySort: taskStore.categories.length,
    tag: newCategoryTag.value.trim() || undefined,
  });

  if (result) {
    newCategoryName.value = '';
    newCategoryTag.value = '';
    showForm.value = false;
    toast?.show('Category created!', 'success');
  } else {
    formError.value = taskStore.error ?? 'Failed to create category.';
  }
}

// ── Edit ─────────────────────────────────────────────────────────────────────

function startEdit(cat: TodoCategory) {
  editingCategoryId.value = cat.id;
  editCategoryName.value = cat.categoryName;
  editCategoryTag.value = cat.tag ?? '';
  editError.value = '';
}

function cancelEdit() {
  editingCategoryId.value = null;
  editCategoryName.value = '';
  editCategoryTag.value = '';
  editError.value = '';
}

async function saveEdit() {
  editError.value = '';
  if (!editingCategoryId.value) return;
  if (!editCategoryName.value.trim()) {
    editError.value = 'Category name is required.';
    return;
  }

  const existing = taskStore.categories.find(c => c.id === editingCategoryId.value);
  const result = await taskStore.updateCategory(editingCategoryId.value, {
    id: editingCategoryId.value,
    categoryName: editCategoryName.value.trim(),
    categorySort: existing?.categorySort ?? 0,
    tag: editCategoryTag.value.trim() || undefined,
    syncDt: new Date().toISOString(),
  });

  if (result) {
    cancelEdit();
    toast?.show('Category updated!', 'success');
  } else {
    editError.value = taskStore.error ?? 'Failed to update category.';
  }
}

// ── Delete ───────────────────────────────────────────────────────────────────

async function handleDeleteCategory(id: string) {
  const confirmed = await confirmDialog?.({
    title: 'Delete Category',
    message: 'Are you sure you want to delete this category? Tasks in this category may be affected.',
    confirmLabel: 'Delete',
    danger: true,
  });
  if (!confirmed) return;

  const ok = await taskStore.deleteCategory(id);
  if (ok) {
    toast?.show('Category deleted.', 'success');
  } else {
    toast?.show(taskStore.error ?? 'Failed to delete category.', 'error');
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function getTaskCount(categoryId: string): number {
  return taskStore.tasks.filter(t => t.todoCategoryId === categoryId).length;
}
</script>

<template>
  <div class="categories-view">
    <header class="view-header">
      <h1>📁 Categories</h1>
      <button @click="showForm = !showForm" class="btn-secondary">
        {{ showForm ? '✕ Cancel' : '+ New Category' }}
      </button>
    </header>

    <!-- New Category Form -->
    <Transition name="slide-down">
      <div v-if="showForm" class="category-form card">
        <h3 class="form-title">✨ New Category</h3>
        <form @submit.prevent="handleCreateCategory">
          <div class="form-row-2">
            <div class="form-group">
              <label for="newCategoryName">Category Name *</label>
              <input
                id="newCategoryName"
                v-model="newCategoryName"
                type="text"
                placeholder="e.g. Work, Personal…"
                required
              />
            </div>
            <div class="form-group">
              <label for="newCategoryTag">Tag (optional)</label>
              <input
                id="newCategoryTag"
                v-model="newCategoryTag"
                type="text"
                placeholder="e.g. urgent, home…"
              />
            </div>
          </div>
          <div v-if="formError" class="error-banner">
            <span class="error-icon">⚠️</span>
            <span>{{ formError }}</span>
          </div>
          <div class="form-actions">
            <button type="submit" :disabled="taskStore.loading" class="btn-primary">
              <span v-if="taskStore.loading" class="spinner"></span>
              Add Category
            </button>
            <button type="button" @click="showForm = false" class="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </Transition>

    <!-- Loading -->
    <div v-if="taskStore.loading && !editingCategoryId" class="loading">
      <span class="empty-icon">⏳</span>
      <p>Loading categories…</p>
    </div>

    <!-- Error -->
    <div v-else-if="taskStore.error && !editingCategoryId" class="error-state">
      ⚠️ {{ taskStore.error }}
    </div>

    <!-- Category list -->
    <div v-else class="category-list">
      <div v-if="taskStore.categories.length === 0" class="empty">
        <span class="empty-icon">📁</span>
        <p>No categories yet. Create your first one!</p>
      </div>

      <div v-else class="category-grid">
        <div
          v-for="cat in taskStore.categories"
          :key="cat.id"
          class="category-card card"
        >
          <!-- Edit mode -->
          <template v-if="editingCategoryId === cat.id">
            <div class="category-edit-form">
              <div class="form-row-2">
                <div class="form-group">
                  <label>Category Name *</label>
                  <input v-model="editCategoryName" type="text" placeholder="Category name" />
                </div>
                <div class="form-group">
                  <label>Tag</label>
                  <input v-model="editCategoryTag" type="text" placeholder="Tag (optional)" />
                </div>
              </div>
              <div v-if="editError" class="error-banner">
                <span class="error-icon">⚠️</span>
                <span>{{ editError }}</span>
              </div>
              <div class="edit-actions">
                <button @click="saveEdit" :disabled="taskStore.loading" class="btn-primary">
                  <span v-if="taskStore.loading" class="spinner"></span>
                  💾 Save
                </button>
                <button @click="cancelEdit" class="btn-secondary">✕ Cancel</button>
              </div>
            </div>
          </template>

          <!-- View mode -->
          <template v-else>
            <div class="category-card-body">
              <div class="category-icon">📁</div>
              <div class="category-info">
                <h3 class="category-name">{{ cat.categoryName }}</h3>
                <div class="category-meta">
                  <span v-if="cat.tag" class="category-tag">{{ cat.tag }}</span>
                  <span class="task-count">{{ getTaskCount(cat.id) }} task{{ getTaskCount(cat.id) !== 1 ? 's' : '' }}</span>
                </div>
              </div>
            </div>
            <div class="category-actions">
              <button @click="startEdit(cat)" class="btn-edit">✏️ Edit</button>
              <button @click="handleDeleteCategory(cat.id)" class="btn-danger">🗑️</button>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}
.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}
</style>
