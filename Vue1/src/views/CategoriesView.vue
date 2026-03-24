<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useTaskStore } from '@/stores';
import type { TodoCategoryCreate, TodoCategoryEdit } from '@/types';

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
.categories-view {
  max-width: 900px;
  margin: 0 auto;
  padding: 1rem;
}

.view-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e8e8e8;
}

.view-header h1 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.75rem;
  font-weight: 700;
}

.category-form {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e8e8e8;
}

.category-form form {
  display: flex;
  gap: 0.75rem;
}

.category-form input {
  flex: 1;
  padding: 0.875rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s ease;
  background: #f8fafc;
}

.category-form input:focus {
  outline: none;
  border-color: #42b883;
  background: white;
}

.loading,
.empty {
  text-align: center;
  padding: 3rem 2rem;
  color: #7f8c8d;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  display: block;
}

.category-list {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  border: 1px solid #e8e8e8;
}

.category-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.category-list li {
  display: flex;
  align-items: center;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
  transition: background 0.2s ease;
}

.category-list li:last-child {
  border-bottom: none;
}

.category-list li:hover {
  background: #fafbfc;
}

.category-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.category-icon {
  font-size: 1.25rem;
  margin-right: 0.75rem;
}

.category-name {
  font-size: 1.05rem;
  color: #2c3e50;
  font-weight: 500;
}

.category-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.85rem;
  color: #95a5a6;
}

.tag {
  background: #f0fdf4;
  color: #42b883;
  padding: 0.25rem 0.625rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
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
  align-items: center;
}

.edit-mode input {
  flex: 1;
  padding: 0.625rem 0.875rem;
  border: 2px solid #e2e8f0;
  border-radius: 6px;
  font-size: 0.95rem;
}

.edit-mode input:focus {
  outline: none;
  border-color: #42b883;
}

.btn-secondary {
  padding: 0.625rem 1.25rem;
  background: white;
  color: #42b883;
  border: 2px solid #42b883;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  background: #f0fdf4;
}

.btn-primary {
  padding: 0.625rem 1.25rem;
  background: linear-gradient(135deg, #42b883 0%, #359268 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(66, 184, 131, 0.3);
}

.btn-edit {
  padding: 0.5rem 1rem;
  background: #eff6ff;
  color: #3b82f6;
  border: 1px solid #bfdbfe;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s ease;
}

.btn-edit:hover {
  background: #3b82f6;
  color: white;
}

.btn-danger {
  padding: 0.5rem 1rem;
  background: #fef2f2;
  color: #e74c3c;
  border: 1px solid #fecaca;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s ease;
}

.btn-danger:hover {
  background: #e74c3c;
  color: white;
  border-color: #e74c3c;
}
</style>
