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
      <h1>⚡ Priorities</h1>
      <button v-if="!showForm" @click="openCreateForm" class="btn-primary">
        + Add Priority
      </button>
    </header>
    
    <!-- Error Message -->
    <div v-if="taskStore.error" class="error">
      ⚠️ {{ taskStore.error }}
    </div>
    
    <!-- Form -->
    <div v-if="showForm" class="priority-form">
      <h3>{{ isEditing ? '✏️ Edit Priority' : '✨ New Priority' }}</h3>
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
            {{ isEditing ? '✓ Update' : '+ Create' }}
          </button>
          <button type="button" @click="cancelForm" class="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
    
    <!-- Loading State -->
    <div v-if="taskStore.loading" class="loading">
      <span class="empty-icon">⏳</span>
      <p>Loading priorities...</p>
    </div>
    
    <!-- Priority List -->
    <div v-else class="priority-list">
      <div v-if="taskStore.priorities.length === 0" class="empty">
        <span class="empty-icon">🎯</span>
        <p>No priorities found.</p>
        <button @click="openCreateForm" class="btn-primary">
          Create your first priority
        </button>
      </div>
      
      <ul v-else>
        <li v-for="priority in taskStore.priorities" :key="priority.id">
          <div class="priority-content">
            <span class="priority-icon">⚡</span>
            <span class="priority-name">{{ priority.priorityName }}</span>
            <span class="priority-meta">
              <span>Sort: {{ priority.prioritySort }}</span>
              <span v-if="priority.tag" class="tag">{{ priority.tag }}</span>
            </span>
          </div>
          <div class="priority-actions">
            <button @click="openEditForm(priority)" class="btn-edit">
              ✏️ Edit
            </button>
            <button @click="handleDelete(priority.id)" class="btn-delete">
              🗑️ Delete
            </button>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.priorities-view {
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

.error {
  background: #fef2f2;
  color: #e74c3c;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  border: 1px solid #fecaca;
}

.priority-form {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e8e8e8;
}

.priority-form h3 {
  margin-top: 0;
  margin-bottom: 1rem;
  color: #2c3e50;
  font-size: 1.25rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.375rem;
  font-weight: 600;
  color: #4a5568;
  font-size: 0.9rem;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s ease;
  background: #f8fafc;
}

.form-group input:focus {
  outline: none;
  border-color: #42b883;
  background: white;
}

.form-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

.btn-primary,
.btn-secondary,
.btn-edit,
.btn-delete {
  padding: 0.625rem 1.25rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  transition: all 0.2s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #42b883 0%, #359268 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(66, 184, 131, 0.3);
}

.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(66, 184, 131, 0.4);
}

.btn-secondary {
  background: #f1f5f9;
  color: #64748b;
}

.btn-secondary:hover {
  background: #e2e8f0;
}

.btn-edit {
  background: #eff6ff;
  color: #3b82f6;
  margin-right: 0.5rem;
}

.btn-edit:hover {
  background: #3b82f6;
  color: white;
}

.btn-delete {
  background: #fef2f2;
  color: #e74c3c;
}

.btn-delete:hover {
  background: #e74c3c;
  color: white;
}

.priority-list {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  border: 1px solid #e8e8e8;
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
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
}

.priority-list li:last-child {
  border-bottom: none;
}

.priority-list li:hover {
  background: #fafbfc;
}

.priority-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.priority-icon {
  font-size: 1.25rem;
  margin-right: 0.75rem;
}

.priority-name {
  font-size: 1.05rem;
  color: #2c3e50;
  font-weight: 500;
}

.priority-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.85rem;
  color: #95a5a6;
}

.tag {
  background: #fef3c7;
  color: #d97706;
  padding: 0.25rem 0.625rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
}

.priority-actions {
  display: flex;
  gap: 0.5rem;
}
</style>
