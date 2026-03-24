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

function getCategoryName(categoryId: string): string {
  const category = taskStore.categories.find(c => c.id === categoryId);
  return category?.categoryName || 'No Category';
}

function getCategoryTag(categoryId: string): string | undefined {
  const category = taskStore.categories.find(c => c.id === categoryId);
  return category?.tag;
}

function getPriorityName(priorityId: string): string {
  const priority = taskStore.priorities.find(p => p.id === priorityId);
  return priority?.priorityName || 'No Priority';
}

function getPriorityTag(priorityId: string): string | undefined {
  const priority = taskStore.priorities.find(p => p.id === priorityId);
  return priority?.tag;
}
</script>

<template>
  <div class="tasks-view">
    <header class="view-header">
      <h1>✓ My Tasks</h1>
      <button @click="showForm = !showForm" class="btn-secondary">
        {{ showForm ? '✕ Cancel' : '+ New Task' }}
      </button>
    </header>
    
    <!-- New Task Form -->
    <div v-if="showForm" class="task-form">
      <form @submit.prevent="handleCreateTask">
        <input
          v-model="newTaskName"
          type="text"
          placeholder="What needs to be done?"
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
      <span class="empty-icon">⏳</span>
      <p>Loading your tasks...</p>
    </div>
    
    <!-- Error State -->
    <div v-else-if="taskStore.error" class="error">
      ⚠️ {{ taskStore.error }}
    </div>
    
    <!-- Task List -->
    <div v-else class="task-list">
      <div v-if="taskStore.tasks.length === 0" class="empty">
        <span class="empty-icon">📝</span>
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
              <span class="category-tag" :title="'Category: ' + getCategoryName(task.todoCategoryId)">
                📁 {{ getCategoryName(task.todoCategoryId) }}
                <span v-if="getCategoryTag(task.todoCategoryId)" class="tag">{{ getCategoryTag(task.todoCategoryId) }}</span>
              </span>
              <span class="priority-tag" :title="'Priority: ' + getPriorityName(task.todoPriorityId)">
                ⚡ {{ getPriorityName(task.todoPriorityId) }}
                <span v-if="getPriorityTag(task.todoPriorityId)" class="tag">{{ getPriorityTag(task.todoPriorityId) }}</span>
              </span>
              <span v-if="task.dueDt" class="due-date">
                📅 {{ formatDate(task.dueDt) }}
              </span>
              <span v-if="task.isArchived" class="archived">Archived</span>
            </span>
          </div>
          
          <div class="task-actions">
            <button @click="handleDeleteTask(task.id)" class="btn-danger">
              🗑️ Delete
            </button>
          </div>
        </li>
      </ul>
    </div>
    
    <!-- Stats -->
    <div class="task-stats" v-if="taskStore.tasks.length > 0">
      <span>Total: <span class="count">{{ taskStore.tasks.length }}</span></span>
      <span>Completed: <span class="count">{{ taskStore.completedTasks.length }}</span></span>
      <span>Pending: <span class="count">{{ taskStore.pendingTasks.length }}</span></span>
    </div>
  </div>
</template>

<style scoped>
.tasks-view {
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

.task-form {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e8e8e8;
}

.task-form form {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.task-form input {
  flex: 1;
  min-width: 200px;
  padding: 0.875rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s ease;
  background: #f8fafc;
}

.task-form input:focus {
  outline: none;
  border-color: #42b883;
  background: white;
}

.task-form select {
  padding: 0.875rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  background: #f8fafc;
  min-width: 150px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.task-form select:focus {
  outline: none;
  border-color: #42b883;
  background: white;
}

.loading,
.error,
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
  color: #e74c3c;
  background: #fef2f2;
  border: 1px solid #fecaca;
}

.task-list {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  border: 1px solid #e8e8e8;
}

.task-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.task-list li {
  display: flex;
  align-items: center;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
  transition: all 0.2s ease;
}

.task-list li:last-child {
  border-bottom: none;
}

.task-list li:hover {
  background: #fafbfc;
}

.task-list li.completed {
  background: #f8faf9;
}

.task-list li.completed .task-name {
  text-decoration: line-through;
  color: #a0aec0;
}

.task-checkbox {
  margin-right: 1.25rem;
}

.task-checkbox input {
  width: 22px;
  height: 22px;
  cursor: pointer;
  accent-color: #42b883;
}

.task-content {
  flex: 1;
}

.task-name {
  font-size: 1.05rem;
  color: #2c3e50;
  font-weight: 500;
  display: block;
  margin-bottom: 0.25rem;
}

.task-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.85rem;
  color: #95a5a6;
  flex-wrap: wrap;
  align-items: center;
}

.category-tag,
.priority-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.tag {
  background: #e0f2fe;
  color: #0284c7;
  padding: 0.125rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
}

.due-date {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.archived {
  background: #fef3c7;
  color: #d97706;
  padding: 0.25rem 0.625rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
}

.task-actions {
  margin-left: 1rem;
}

.btn-secondary {
  padding: 0.625rem 1.25rem;
  background: white;
  color: #42b883;
  border: 2px solid #42b883;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 600;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  background: #f0fdf4;
  transform: translateY(-1px);
}

.btn-primary {
  padding: 0.875rem 1.75rem;
  background: linear-gradient(135deg, #42b883 0%, #359268 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(66, 184, 131, 0.3);
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(66, 184, 131, 0.4);
}

.btn-primary:disabled {
  background: #a8dcc5;
  cursor: not-allowed;
}

.btn-danger {
  padding: 0.5rem 1rem;
  background: #fef2f2;
  color: #e74c3c;
  border: 1px solid #fecaca;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s ease;
}

.btn-danger:hover {
  background: #e74c3c;
  color: white;
  border-color: #e74c3c;
}

.task-stats {
  display: flex;
  gap: 2rem;
  justify-content: center;
  margin-top: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.task-stats span {
  color: #606c76;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.task-stats .count {
  background: #f0fdf4;
  color: #42b883;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-weight: 600;
}
</style>
