<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useListStore } from '@/stores';
import type { ListItemCreate } from '@/types';

const listStore = useListStore();

const newItemDescription = ref('');
const showForm = ref(false);
const editingItemId = ref<string | null>(null);
const editDescription = ref('');

onMounted(() => {
  listStore.fetchItems();
});

async function handleCreateItem() {
  if (!newItemDescription.value.trim()) return;
  
  const item: ListItemCreate = {
    description: newItemDescription.value.trim(),
  };
  
  const result = await listStore.createItem(item);
  if (result) {
    newItemDescription.value = '';
    showForm.value = false;
  }
}

function startEdit(item: { id: string; description: string }) {
  editingItemId.value = item.id;
  editDescription.value = item.description;
}

async function saveEdit() {
  if (!editingItemId.value || !editDescription.value.trim()) return;
  
  const updated: ListItemCreate = {
    description: editDescription.value.trim(),
  };
  
  await listStore.updateItem(editingItemId.value, updated);
  cancelEdit();
}

function cancelEdit() {
  editingItemId.value = null;
  editDescription.value = '';
}

async function handleToggleComplete(id: string) {
  await listStore.toggleComplete(id);
}

async function handleDeleteItem(id: string) {
  if (confirm('Are you sure you want to delete this item?')) {
    await listStore.deleteItem(id);
  }
}
</script>

<template>
  <div class="list-view">
    <header class="view-header">
      <h1>List Items</h1>
      <button @click="showForm = !showForm" class="btn-secondary">
        {{ showForm ? 'Cancel' : '+ New Item' }}
      </button>
    </header>
    
    <!-- New Item Form -->
    <div v-if="showForm" class="item-form">
      <form @submit.prevent="handleCreateItem">
        <input
          v-model="newItemDescription"
          type="text"
          placeholder="Enter item description..."
          required
        />
        <button type="submit" :disabled="listStore.loading" class="btn-primary">
          Add Item
        </button>
      </form>
    </div>
    
    <!-- Loading State -->
    <div v-if="listStore.loading" class="loading">
      Loading items...
    </div>
    
    <!-- Error State -->
    <div v-else-if="listStore.error" class="error">
      {{ listStore.error }}
    </div>
    
    <!-- Item List -->
    <div v-else class="item-list">
      <div v-if="listStore.items.length === 0" class="empty">
        <p>No items yet. Create your first item!</p>
      </div>
      
      <ul v-else>
        <li 
          v-for="item in listStore.items" 
          :key="item.id"
          :class="{ completed: item.completed }"
        >
          <!-- Edit Mode -->
          <div v-if="editingItemId === item.id" class="edit-mode">
            <input
              v-model="editDescription"
              type="text"
              @keyup.enter="saveEdit"
              @keyup.escape="cancelEdit"
            />
            <button @click="saveEdit" class="btn-primary">Save</button>
            <button @click="cancelEdit" class="btn-secondary">Cancel</button>
          </div>
          
          <!-- View Mode -->
          <template v-else>
            <div class="item-checkbox">
              <input
                type="checkbox"
                :checked="item.completed"
                @change="handleToggleComplete(item.id)"
              />
            </div>
            
            <div class="item-content">
              <span class="item-description">{{ item.description }}</span>
            </div>
            
            <div class="item-actions">
              <button @click="startEdit(item)" class="btn-edit">Edit</button>
              <button @click="handleDeleteItem(item.id)" class="btn-danger">
                Delete
              </button>
            </div>
          </template>
        </li>
      </ul>
    </div>
    
    <!-- Stats -->
    <div class="item-stats">
      <span>Total: {{ listStore.totalCount }}</span>
      <span>Completed: {{ listStore.completedItems.length }}</span>
      <span>Pending: {{ listStore.pendingItems.length }}</span>
    </div>
  </div>
</template>

<style scoped>
.list-view {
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

.item-form {
  background: #f9f9f9;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
}

.item-form form {
  display: flex;
  gap: 0.5rem;
}

.item-form input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.loading,
.error,
.empty {
  text-align: center;
  padding: 2rem;
  color: #666;
}

.error {
  color: #e74c3c;
  background: #fdeaea;
  border-radius: 4px;
}

.item-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.item-list li {
  display: flex;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #eee;
}

.item-list li.completed .item-description {
  text-decoration: line-through;
  color: #999;
}

.item-checkbox {
  margin-right: 1rem;
}

.item-checkbox input {
  width: 20px;
  height: 20px;
  cursor: pointer;
}

.item-content {
  flex: 1;
}

.item-description {
  font-size: 1rem;
  color: #333;
}

.item-actions {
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

.item-stats {
  display: flex;
  gap: 1.5rem;
  justify-content: center;
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
  color: #666;
  font-size: 0.9rem;
}
</style>
