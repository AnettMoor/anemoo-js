<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useTaskStore } from '@/stores';
import type { TodoCategoryCreate, TodoCategoryEdit } from '@/types';

const taskStore = useTaskStore();

const newCategoryName = ref('');
const showForm = ref(false);
const editingCategoryId = ref<string | null>(null);
const editName = ref('');

onMounted(() => {
  taskStore.fetchCategories();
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
  if (confirm('Are you sure you want to delete this category?')) {
    await taskStore.deleteCategory(id);
  }
}
</script>

<template>
  <div class="categories-view">
    <header class="view-header">
      <h1>Todo Categories</h1>
      <button @click="showForm = !showForm" class="btn-secondary">
        {{ showForm ? 'Cancel' : '+ New Category' }}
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
      Loading categories...
    </div>
    
    <!-- Category List -->
    <div v-else class="category-list">
      <div v-if="taskStore.categories.length === 0" class="empty">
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
            <span class="category-name">{{ category.categoryName }}</span>
            <span class="category-meta">
              <span v-if="category.tag" class="tag">{{ category.tag }}</span>
              Sort: {{ category.categorySort }}
            </span>
          </div>
          
          <div v-if="editingCategoryId !== category.id" class="category-actions">
            <button @click="startEdit(category)" class="btn-edit">Edit</button>
            <button @click="handleDeleteCategory(category.id)" class="btn-danger">
              Delete
            </button>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.categories-view {
  max-width: 800px;
  margin: 0 auto;
  padding: 1rem;
}

.view-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.view-header h1 {
  margin: 0;
  color: #333;
}

.category-form {
  background: #f9f9f9;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
}

.category-form form {
  display: flex;
  gap: 0.5rem;
}

.category-form input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.loading,
.empty {
  text-align: center;
  padding: 2rem;
  color: #666;
}

.category-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.category-list li {
  display: flex;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #eee;
}

.category-content {
  flex: 1;
}

.category-name {
  font-size: 1rem;
  color: #333;
  font-weight: 500;
}

.category-meta {
  display: block;
  font-size: 0.85rem;
  color: #999;
  margin-top: 0.25rem;
}

.tag {
  background: #e8f8f0;
  color: #42b883;
  padding: 0.125rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  margin-right: 0.5rem;
}

.category-actions {
  display: flex;
  gap: 0.5rem;
  margin-left: 1rem;
}

.edit-mode {
  display: flex;
  gap: 0.5rem;
  flex: 1;
}

.edit-mode input {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.btn-secondary {
  padding: 0.5rem 1rem;
  background: #fff;
  color: #42b883;
  border: 2px solid #42b883;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
}

.btn-secondary:hover {
  background: #f0fdf4;
}

.btn-primary {
  padding: 0.75rem 1.5rem;
  background: #42b883;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.btn-primary:hover:not(:disabled) {
  background: #359268;
}

.btn-edit {
  padding: 0.5rem 1rem;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.btn-edit:hover {
  background: #2980b9;
}

.btn-danger {
  padding: 0.5rem 1rem;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.btn-danger:hover {
  background: #c0392b;
}
</style>
