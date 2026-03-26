<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useTaskStore } from '@/stores';
import type { TodoTaskCreate } from '@/types';
import '@/assets/css/tasks.css';

const taskStore = useTaskStore();

// Search/filter state
const searchKeyword = ref('');
const searchCategoryId = ref<string>('');
const searchTag = ref<string>('');

// Form state
const newTaskName = ref('');
const selectedCategoryId = ref<string>('');
const selectedPriorityId = ref<string>('');
const selectedDueDate = ref<string>('');
const showForm = ref(false);
const editingTaskId = ref<string | null>(null);

// Edit state
const editTaskName = ref('');
const editCategoryId = ref<string>('');
const editPriorityId = ref<string>('');
const editDueDate = ref<string>('');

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
    dueDt: selectedDueDate.value || undefined,
    isCompleted: false,
    isArchived: false,
    todoCategoryId: selectedCategoryId.value,
    todoPriorityId: selectedPriorityId.value,
    syncDt: now,
  };
  
  const result = await taskStore.createTask(task);
  if (result) {
    newTaskName.value = '';
    selectedDueDate.value = '';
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

function startEditTask(task: any) {
  editingTaskId.value = task.id;
  editTaskName.value = task.taskName;
  editCategoryId.value = task.todoCategoryId;
  editPriorityId.value = task.todoPriorityId;
  editDueDate.value = task.dueDt ? task.dueDt.split('T')[0] : '';
}

function cancelEditTask() {
  editingTaskId.value = null;
  editTaskName.value = '';
  editCategoryId.value = '';
  editPriorityId.value = '';
  editDueDate.value = '';
}

async function saveEditTask() {
  if (!editingTaskId.value || !editTaskName.value.trim()) return;
  
  if (!editCategoryId.value || !editPriorityId.value) {
    alert('Please select a category and priority.');
    return;
  }
  
  const task: TodoTaskCreate = {
    id: editingTaskId.value,
    taskName: editTaskName.value.trim(),
    todoCategoryId: editCategoryId.value,
    todoPriorityId: editPriorityId.value,
    dueDt: editDueDate.value || undefined,
  };
  
  const result = await taskStore.updateTask(editingTaskId.value, task);
  if (result) {
    cancelEditTask();
  }
}

function formatDate(dateString: string): string {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-GB');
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

// Filtered tasks based on search criteria
const filteredTasks = computed(() => {
  let result = taskStore.tasks;
  
  // Filter by keyword (search in task name)
  if (searchKeyword.value.trim()) {
    const keyword = searchKeyword.value.toLowerCase().trim();
    result = result.filter(task => 
      task.taskName.toLowerCase().includes(keyword)
    );
  }
  
  // Filter by category
  if (searchCategoryId.value) {
    result = result.filter(task => 
      task.todoCategoryId === searchCategoryId.value
    );
  }
  
  // Filter by tag (from category)
  if (searchTag.value) {
    result = result.filter(task => {
      const category = taskStore.categories.find(c => c.id === task.todoCategoryId);
      return category?.tag === searchTag.value;
    });
  }
  
  return result;
});

// Get unique tags from categories
const availableTags = computed(() => {
  const tags = new Set<string>();
  taskStore.categories.forEach(cat => {
    if (cat.tag) {
      tags.add(cat.tag);
    }
  });
  return Array.from(tags);
});

function clearFilters() {
  searchKeyword.value = '';
  searchCategoryId.value = '';
  searchTag.value = '';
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
    
    <!-- Search/Filter Bar -->
    <div class="search-filter-bar">
      <input
        v-model="searchKeyword"
        type="text"
        placeholder="🔍 Search tasks..."
        class="search-input"
      />
      <select v-model="searchCategoryId" class="filter-select">
        <option value="">All Categories</option>
        <option v-for="cat in taskStore.categories" :key="cat.id" :value="cat.id">
          {{ cat.categoryName }}
        </option>
      </select>
      <select v-model="searchTag" class="filter-select">
        <option value="">All Tags</option>
        <option v-for="tag in availableTags" :key="tag" :value="tag">
          {{ tag }}
        </option>
      </select>
      <button 
        v-if="searchKeyword || searchCategoryId || searchTag" 
        @click="clearFilters" 
        class="btn-clear"
      >
        ✕ Clear
      </button>
    </div>
    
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
        <input
          v-model="selectedDueDate"
          type="date"
          class="date-input"
        />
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
      <div v-if="filteredTasks.length === 0" class="empty">
        <span class="empty-icon">📝</span>
        <p v-if="searchKeyword || searchCategoryId || searchTag">No tasks match your filters.</p>
        <p v-else>No tasks yet. Create your first task!</p>
      </div>
      
      <ul v-else>
        <li 
          v-for="task in filteredTasks" 
          :key="task.id"
          :class="{ completed: task.isCompleted }"
        >
          <!-- Edit Mode -->
          <template v-if="editingTaskId === task.id">
            <div class="task-edit-form">
              <input
                v-model="editTaskName"
                type="text"
                placeholder="Task name"
                required
              />
              <select v-model="editCategoryId" required>
                <option value="" disabled>Select Category</option>
                <option v-for="cat in taskStore.categories" :key="cat.id" :value="cat.id">
                  {{ cat.categoryName }}
                </option>
              </select>
              <select v-model="editPriorityId" required>
                <option value="" disabled>Select Priority</option>
                <option v-for="prio in taskStore.priorities" :key="prio.id" :value="prio.id">
                  {{ prio.priorityName }}
                </option>
              </select>
              <input
                v-model="editDueDate"
                type="date"
                class="date-input"
              />
              <div class="edit-actions">
                <button @click="saveEditTask" :disabled="taskStore.loading" class="btn-primary">
                  💾 Save
                </button>
                <button @click="cancelEditTask" class="btn-secondary">
                  ✕ Cancel
                </button>
              </div>
            </div>
          </template>
          
          <!-- View Mode -->
          <template v-else>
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
              <button @click="startEditTask(task)" class="btn-edit">
                ✏️ Edit
              </button>
              <button @click="handleDeleteTask(task.id)" class="btn-danger">
                🗑️ Delete
              </button>
            </div>
          </template>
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
/* Component-specific styles moved to src/assets/css/tasks.css */
</style>
