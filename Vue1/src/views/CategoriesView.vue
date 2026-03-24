<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useTaskStore } from '@/stores';
import type { TodoCategoryCreate, TodoCategoryEdit } from '@/types';
import '@/assets/css/categories.css';

const taskStore = useTaskStore();

const newCategoryName = ref('');
const showForm = ref(false);
const editingCategoryId = ref<string | null>(null);
const editName = ref('');

onMounted(async () => {
  // Fetch tasks and categories to check for related tasks before delete
  await Promise.all([
    taskStore.fetchCategories(),
    taskStore.fetchTasks(),
  ]);
});

async function handleCreateCategory() {
  if (!newCategoryName.value.trim()) return;
  
  const category: TodoCategoryCreate = {
    categoryName: newCategoryName.value.trim(),
    categorySort: taskStore.categories.length,
  };
  
  const result = await taskStore.createCategory(category);
  if (result) {
    newCategoryName.value = '';
    showForm.value = false;
  }
}

function startEdit(category: { id: string; categoryName: string }) {
  editingCategoryId.value = category.id;
  editName.value = category.categoryName;
}

async function saveEdit() {
  if (!editingCategoryId.value || !editName.value.trim()) return;
  
  const category = taskStore.categories.find(c => c.id === editingCategoryId.value);
  if (!category) return;
  
  const updated: TodoCategoryEdit = {
    id: editingCategoryId.value,
    categoryName: editName.value.trim(),
    categorySort: category.categorySort,
    syncDt: category.syncDt,
  };
  
  await taskStore.updateCategory(editingCategoryId.value, updated);
  cancelEdit();
}

function cancelEdit() {
  editingCategoryId.value = null;
  editName.value = '';
}

async function handleDeleteCategory(id: string) {
  if (!confirm('Are you sure you want to delete this category?')) {
    return;
  }
  
  // Check if there are tasks using this category
  const relatedTasks = taskStore.tasks.filter(t => t.todoCategoryId === id);
  if (relatedTasks.length > 0) {
    alert(`Cannot delete this category because it has ${relatedTasks.length} task(s) associated with it. Please delete or reassign the tasks first.`);
    return;
  }
  
  const result = await taskStore.deleteCategory(id);
  if (!result) {
    alert('Failed to delete category. ' + (taskStore.error || 'Please try again.'));
  }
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
    <div v-if="showForm" class="category-form">
      <form @submit.prevent="handleCreateCategory">
        <input
          v-model="newCategoryName"
          type="text"
          placeholder="Enter category name..."
          required
        />
        <button type="submit" :disabled="taskStore.loading" class="btn-primary">
          Add Category
        </button>
      </form>
    </div>
    
    <!-- Loading State -->
    <div v-if="taskStore.loading" class="loading">
      <span class="empty-icon">⏳</span>
      <p>Loading categories...</p>
    </div>
    
    <!-- Category List -->
    <div v-else class="category-list">
      <div v-if="taskStore.categories.length === 0" class="empty">
        <span class="empty-icon">📂</span>
        <p>No categories yet. Create your first category!</p>
      </div>
      
      <ul v-else>
        <li v-for="category in taskStore.categories" :key="category.id">
          <!-- Edit Mode -->
          <div v-if="editingCategoryId === category.id" class="edit-mode">
            <input
              v-model="editName"
              type="text"
              @keyup.enter="saveEdit"
              @keyup.escape="cancelEdit"
            />
            <button @click="saveEdit" class="btn-primary">Save</button>
            <button @click="cancelEdit" class="btn-secondary">Cancel</button>
          </div>
          
          <!-- View Mode -->
          <div v-else class="category-content">
            <span class="category-icon">📁</span>
            <span class="category-name">{{ category.categoryName }}</span>
            <span class="category-meta">
              <span v-if="category.tag" class="tag">{{ category.tag }}</span>
              Sort: {{ category.categorySort }}
            </span>
          </div>
          
          <div v-if="editingCategoryId !== category.id" class="category-actions">
            <button @click="startEdit(category)" class="btn-edit">✏️ Edit</button>
            <button @click="handleDeleteCategory(category.id)" class="btn-danger">
              🗑️ Delete
            </button>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
/* Component-specific styles moved to src/assets/css/categories.css */
</style>
