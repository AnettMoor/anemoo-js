<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useTaskStore } from '@/stores';
import type { TodoPriorityCreate } from '@/types';
import '@/assets/css/priorities.css';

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

onMounted(async () => {
  // Fetch tasks and priorities to check for related tasks before delete
  await Promise.all([
    taskStore.fetchPriorities(),
    taskStore.fetchTasks(),
  ]);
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
  if (!confirm('Are you sure you want to delete this priority?')) {
    return;
  }
  
  // Check if there are tasks using this priority
  const relatedTasks = taskStore.tasks.filter(t => t.todoPriorityId === id);
  if (relatedTasks.length > 0) {
    alert(`Cannot delete this priority because it has ${relatedTasks.length} task(s) associated with it. Please delete or reassign the tasks first.`);
    return;
  }
  
  const result = await taskStore.deletePriority(id);
  if (!result) {
    alert('Failed to delete priority. ' + (taskStore.error || 'Please try again.'));
  }
};

const cancelForm = () => {
  resetForm();
};

onMounted(async () => {
  // Fetch tasks and priorities to check for related tasks before delete
  await Promise.all([
    taskStore.fetchPriorities(),
    taskStore.fetchTasks(),
  ]);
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
/* Component-specific styles moved to src/assets/css/priorities.css */
</style>
