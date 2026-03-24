<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useTaskStore } from '@/stores';
import type { TodoTaskCreate } from '@/types';

const taskStore = useTaskStore();

const newTaskName = ref('');
const selectedCategoryId = ref<string>('');
const selectedPriorityId = ref<string>('');
const showForm = ref(false);
const editingTaskId = ref<string | null>(null);

onMounted(async () => {
  await taskStore.initialize();
  // Set default selections if available
  const firstCat = taskStore.categories[0];
  const firstPrio = taskStore.priorities[0];
  if (firstCat) {
    selectedCategoryId.value = firstCat.id;
  }
  if (firstPrio) {
    selectedPriorityId.value = firstPrio.id;
  }
});

async function handleCreateTask() {
  if (!newTaskName.value.trim()) return;
  
  if (!selectedCategoryId.value || !selectedPriorityId.value) {
    alert('Please select a category and priority.');
    return;
  }
  
  // Generate UUID for the task
  const uuid = crypto.randomUUID();
  const now = new Date().toISOString();
  
  const task: TodoTaskCreate = {
    id: uuid,
    taskName: newTaskName.value.trim(),
    taskSort: taskStore.tasks.length,
    createdDt: now,
    dueDt: now,
    isCompleted: false,
    isArchived: false,
    todoCategoryId: selectedCategoryId.value,
    todoPriorityId: selectedPriorityId.value,
    syncDt: now,
  };
  
  const result = await taskStore.createTask(task);
  if (result) {
    newTaskName.value = '';
    showForm.value = false;
  }
}

async function handleToggleComplete(id: string) {
  await taskStore.toggleTaskComplete(id);
}

async function handleDeleteTask(id: string) {
  if (confirm('Are you sure you want to delete this task?')) {
    await taskStore.deleteTask(id);
  }
}

function formatDate(dateString: string): string {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString();
}
</script>

<template>
  <div class="tasks-view">
    <header class="view-header">
      <h1>Todo Tasks</h1>
      <button @click="showForm = !showForm" class="btn-secondary">
        {{ showForm ? 'Cancel' : '+ New Task' }}
      </button>
    </header>
    
    <!-- New Task Form -->
    <div v-if="showForm" class="task-form">
      <form @submit.prevent="handleCreateTask">
        <input
          v-model="newTaskName"
          type="text"
          placeholder="Enter task name..."
          required
        />
        <select v-model="selectedCategoryId" required>
          <option value="" disabled>Select Category</option>
          <option v-for="cat in taskStore.categories" :key="cat.id" :value="cat.id">
            {{ cat.categoryName }}
          </option>
        </select>
        <select v-model="selectedPriorityId" required>
          <option value="" disabled>Select Priority</option>
          <option v-for="prio in taskStore.priorities" :key="prio.id" :value="prio.id">
            {{ prio.priorityName }}
          </option>
        </select>
        <button type="submit" :disabled="taskStore.loading" class="btn-primary">
          Add Task
        </button>
      </form>
    </div>
    
    <!-- Loading State -->
    <div v-if="taskStore.loading" class="loading">
      Loading tasks...
    </div>
    
    <!-- Error State -->
    <div v-else-if="taskStore.error" class="error">
      {{ taskStore.error }}
    </div>
    
    <!-- Task List -->
    <div v-else class="task-list">
      <div v-if="taskStore.tasks.length === 0" class="empty">
        <p>No tasks yet. Create your first task!</p>
      </div>
      
      <ul v-else>
        <li 
          v-for="task in taskStore.tasks" 
          :key="task.id"
          :class="{ completed: task.isCompleted }"
        >
          <div class="task-checkbox">
            <input
              type="checkbox"
              :checked="task.isCompleted"
              @change="handleToggleComplete(task.id)"
            />
          </div>
          
          <div class="task-content">
            <span class="task-name">{{ task.taskName }}</span>
            <span class="task-meta">
              <span v-if="task.dueDt" class="due-date">
                Due: {{ formatDate(task.dueDt) }}
              </span>
              <span v-if="task.isArchived" class="archived">Archived</span>
            </span>
          </div>
          
          <div class="task-actions">
            <button @click="handleDeleteTask(task.id)" class="btn-danger">
              Delete
            </button>
          </div>
        </li>
      </ul>
    </div>
    
    <!-- Stats -->
    <div class="task-stats">
      <span>Total: {{ taskStore.tasks.length }}</span>
      <span>Completed: {{ taskStore.completedTasks.length }}</span>
      <span>Pending: {{ taskStore.pendingTasks.length }}</span>
    </div>
  </div>
</template>

<style scoped>
.tasks-view {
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

.task-form {
  background: #f9f9f9;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
}

.task-form form {
  display: flex;
  gap: 0.5rem;
}

.task-form input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.task-form input:focus {
  outline: none;
  border-color: #42b883;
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

.task-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.task-list li {
  display: flex;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #eee;
  transition: background 0.2s;
}

.task-list li:hover {
  background: #fafafa;
}

.task-list li.completed .task-name {
  text-decoration: line-through;
  color: #999;
}

.task-checkbox {
  margin-right: 1rem;
}

.task-checkbox input {
  width: 20px;
  height: 20px;
  cursor: pointer;
}

.task-content {
  flex: 1;
}

.task-name {
  font-size: 1rem;
  color: #333;
}

.task-meta {
  display: block;
  font-size: 0.85rem;
  color: #999;
  margin-top: 0.25rem;
}

.due-date {
  margin-right: 0.5rem;
}

.archived {
  background: #f39c12;
  color: white;
  padding: 0.125rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
}

.task-actions {
  margin-left: 1rem;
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

.btn-primary:disabled {
  background: #a8dcc5;
  cursor: not-allowed;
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

.task-stats {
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
