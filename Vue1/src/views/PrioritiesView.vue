<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useTaskStore } from '@/stores';
import type { TodoPriorityCreate } from '@/types';

const taskStore = useTaskStore();

// Form state
const showForm = ref(false);
const isEditing = ref(false);
const editingId = ref<string | null>(null);
const formData = ref<TodoPriorityCreate>({
  priorityName: '',
  prioritySort: 0,
  tag: ''
});

const resetForm = () => {
  formData.value = {
    priorityName: '',
    prioritySort: 0,
    tag: ''
  };
  isEditing.value = false;
  editingId.value = null;
  showForm.value = false;
};

const openCreateForm = () => {
  resetForm();
  showForm.value = true;
};

const openEditForm = (priority: { id: string; priorityName: string; prioritySort: number; tag?: string }) => {
  formData.value = {
    priorityName: priority.priorityName,
    prioritySort: priority.prioritySort,
    tag: priority.tag || ''
  };
  editingId.value = priority.id;
  isEditing.value = true;
  showForm.value = true;
};

const handleSubmit = async () => {
  if (!formData.value.priorityName.trim()) {
    return;
  }

  if (isEditing.value && editingId.value) {
    await taskStore.updatePriority(editingId.value, formData.value);
  } else {
    await taskStore.createPriority(formData.value);
  }
  
  resetForm();
};

const handleDelete = async (id: string) => {
  if (confirm('Are you sure you want to delete this priority?')) {
    await taskStore.deletePriority(id);
  }
};

const cancelForm = () => {
  resetForm();
};

onMounted(() => {
  taskStore.fetchPriorities();
});
</script>

<template>
  <div class="priorities-view">
    <header class="view-header">
      <h1>Todo Priorities</h1>
      <button v-if="!showForm" @click="openCreateForm" class="btn-primary">
        Add Priority
      </button>
    </header>
    
    <!-- Error Message -->
    <div v-if="taskStore.error" class="error">
      {{ taskStore.error }}
    </div>
    
    <!-- Form -->
    <div v-if="showForm" class="priority-form">
      <h3>{{ isEditing ? 'Edit Priority' : 'New Priority' }}</h3>
      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="priorityName">Priority Name *</label>
          <input 
            id="priorityName" 
            v-model="formData.priorityName" 
            type="text" 
            required 
            placeholder="e.g., High, Medium, Low"
          />
        </div>
        
        <div class="form-group">
          <label for="prioritySort">Sort Order</label>
          <input 
            id="prioritySort" 
            v-model.number="formData.prioritySort" 
            type="number" 
          />
        </div>
        
        <div class="form-group">
          <label for="tag">Tag</label>
          <input 
            id="tag" 
            v-model="formData.tag" 
            type="text" 
            placeholder="Optional tag"
          />
        </div>
        
        <div class="form-actions">
          <button type="submit" class="btn-primary">
            {{ isEditing ? 'Update' : 'Create' }}
          </button>
          <button type="button" @click="cancelForm" class="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
    
    <!-- Loading State -->
    <div v-if="taskStore.loading" class="loading">
      Loading priorities...
    </div>
    
    <!-- Priority List -->
    <div v-else class="priority-list">
      <div v-if="taskStore.priorities.length === 0" class="empty">
        <p>No priorities found.</p>
        <button @click="openCreateForm" class="btn-primary">
          Create your first priority
        </button>
      </div>
      
      <ul v-else>
        <li v-for="priority in taskStore.priorities" :key="priority.id">
          <div class="priority-content">
            <span class="priority-name">{{ priority.priorityName }}</span>
            <span class="priority-meta">
              <span>Sort: {{ priority.prioritySort }}</span>
              <span v-if="priority.tag" class="tag">{{ priority.tag }}</span>
            </span>
          </div>
          <div class="priority-actions">
            <button @click="openEditForm(priority)" class="btn-edit">
              Edit
            </button>
            <button @click="handleDelete(priority.id)" class="btn-delete">
              Delete
            </button>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.priorities-view {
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

.loading,
.empty {
  text-align: center;
  padding: 2rem;
  color: #666;
}

.error {
  background: #fee;
  color: #c33;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1rem;
}

.priority-form {
  background: #f9f9f9;
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
}

.priority-form h3 {
  margin-top: 0;
  margin-bottom: 1rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.25rem;
  font-weight: 500;
  color: #333;
}

.form-group input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.form-group input:focus {
  outline: none;
  border-color: #42b883;
}

.form-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
}

.btn-primary,
.btn-secondary,
.btn-edit,
.btn-delete {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
}

.btn-primary {
  background: #42b883;
  color: white;
}

.btn-primary:hover {
  background: #3aa876;
}

.btn-secondary {
  background: #ccc;
  color: #333;
}

.btn-secondary:hover {
  background: #bbb;
}

.btn-edit {
  background: #2199e8;
  color: white;
  margin-right: 0.5rem;
}

.btn-edit:hover {
  background: #1a7cc5;
}

.btn-delete {
  background: #e74c3c;
  color: white;
}

.btn-delete:hover {
  background: #c0392b;
}

.priority-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.priority-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border-bottom: 1px solid #eee;
}

.priority-list li:hover {
  background: #fafafa;
}

.priority-content {
  flex: 1;
}

.priority-name {
  font-size: 1rem;
  color: #333;
  font-weight: 500;
}

.priority-meta {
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
  margin-left: 0.5rem;
}

.priority-actions {
  display: flex;
  gap: 0.5rem;
}
</style>
