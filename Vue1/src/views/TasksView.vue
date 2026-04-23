<script setup lang="ts">
import { ref, computed, onMounted, inject } from 'vue';
import { useTaskStore } from '@/stores';
import type { TodoTask, TodoTaskCreate } from '@/types';
import '@/assets/css/tasks.css';

const taskStore = useTaskStore();

// Injected from App.vue
const toast = inject<{ show: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void }>('toast');
const confirmDialog = inject<(opts: { title?: string; message: string; confirmLabel?: string; danger?: boolean }) => Promise<boolean>>('confirm');

// Search/filter state
const searchKeyword = ref('');
const searchCategoryId = ref('');
const searchTag = ref('');

// New task form state
const showForm = ref(false);
const newTaskName = ref('');
const selectedCategoryId = ref('');
const selectedPriorityId = ref('');
const selectedDueDate = ref('');
const formError = ref('');

// Edit state
const editingTaskId = ref<string | null>(null);
const editTaskName = ref('');
const editCategoryId = ref('');
const editPriorityId = ref('');
const editDueDate = ref('');
const editError = ref('');

onMounted(async () => {
  await taskStore.initialize();
  // Pre-select first available category and priority
  if (taskStore.categories[0]) selectedCategoryId.value = taskStore.categories[0].id;
  if (taskStore.priorities[0]) selectedPriorityId.value = taskStore.priorities[0].id;
});

// ── Create ──────────────────────────────────────────────────────────────────

async function handleCreateTask() {
  formError.value = '';
  if (!newTaskName.value.trim()) {
    formError.value = 'Task name is required.';
    return;
  }
  if (!selectedCategoryId.value) {
    formError.value = 'Please select a category.';
    return;
  }
  if (!selectedPriorityId.value) {
    formError.value = 'Please select a priority.';
    return;
  }

  const now = new Date().toISOString();
  const task: TodoTaskCreate = {
    id: crypto.randomUUID(),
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

  //call taskstore (data and api logic)
  const result = await taskStore.createTask(task);

  if (result) {
    newTaskName.value = '';
    selectedDueDate.value = '';
    showForm.value = false;
    toast?.show('Task created!', 'success');
  } else {
    formError.value = taskStore.error ?? 'Failed to create task.';
  }
}

// ── Toggle complete ──────────────────────────────────────────────────────────

async function handleToggleComplete(id: string) {
  await taskStore.toggleTaskComplete(id);
}

// ── Delete ───────────────────────────────────────────────────────────────────

async function handleDeleteTask(id: string) {
  const confirmed = await confirmDialog?.({
    title: 'Delete Task',
    message: 'Are you sure you want to delete this task? This cannot be undone.',
    confirmLabel: 'Delete',
    danger: true,
  });
  if (!confirmed) return;

  const ok = await taskStore.deleteTask(id);
  if (ok) {
    toast?.show('Task deleted.', 'success');
  } else {
    toast?.show(taskStore.error ?? 'Failed to delete task.', 'error');
  }
}

// ── Edit ─────────────────────────────────────────────────────────────────────

function startEditTask(task: TodoTask) {
  editingTaskId.value = task.id;
  editTaskName.value = task.taskName;
  editCategoryId.value = task.todoCategoryId;
  editPriorityId.value = task.todoPriorityId;
  editDueDate.value = task.dueDt ? (task.dueDt.split('T')[0] ?? '') : '';
  editError.value = '';
}

function cancelEditTask() {
  editingTaskId.value = null;
  editTaskName.value = '';
  editCategoryId.value = '';
  editPriorityId.value = '';
  editDueDate.value = '';
  editError.value = '';
}

async function saveEditTask() {
  editError.value = '';
  if (!editingTaskId.value) return;
  if (!editTaskName.value.trim()) {
    editError.value = 'Task name is required.';
    return;
  }
  if (!editCategoryId.value) {
    editError.value = 'Please select a category.';
    return;
  }
  if (!editPriorityId.value) {
    editError.value = 'Please select a priority.';
    return;
  }

  // Preserve all existing server-side fields
  const existing = taskStore.tasks.find(t => t.id === editingTaskId.value);
  if (!existing) return;

  const now = new Date().toISOString();
  const task: TodoTaskCreate = {
    id: editingTaskId.value,
    taskName: editTaskName.value.trim(),
    taskSort: existing.taskSort,
    createdDt: existing.createdDt,
    dueDt: editDueDate.value || undefined,
    isCompleted: existing.isCompleted,
    isArchived: existing.isArchived,
    todoCategoryId: editCategoryId.value,
    todoPriorityId: editPriorityId.value,
    syncDt: now,
  };

  const result = await taskStore.updateTask(editingTaskId.value, task);
  if (result) {
    cancelEditTask();
    toast?.show('Task updated!', 'success');
  } else {
    editError.value = taskStore.error ?? 'Failed to update task.';
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateString: string | undefined): string {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-GB');
}

function isOverdue(dueDt: string | undefined): boolean {
  if (!dueDt) return false;
  return new Date(dueDt) < new Date();
}

function getCategoryName(id: string): string {
  return taskStore.categories.find(c => c.id === id)?.categoryName ?? 'No Category';
}

function getCategoryTag(id: string): string | undefined {
  return taskStore.categories.find(c => c.id === id)?.tag;
}

function getPriorityName(id: string): string {
  return taskStore.priorities.find(p => p.id === id)?.priorityName ?? 'No Priority';
}

function getPriorityTag(id: string): string | undefined {
  return taskStore.priorities.find(p => p.id === id)?.tag;
}

// ── Filtering ────────────────────────────────────────────────────────────────

const filteredTasks = computed(() => {
  let result = taskStore.tasks;

  if (searchKeyword.value.trim()) {
    const kw = searchKeyword.value.toLowerCase().trim();
    result = result.filter(t => t.taskName.toLowerCase().includes(kw));
  }
  if (searchCategoryId.value) {
    result = result.filter(t => t.todoCategoryId === searchCategoryId.value);
  }
  if (searchTag.value) {
    result = result.filter(t => {
      const cat = taskStore.categories.find(c => c.id === t.todoCategoryId);
      return cat?.tag === searchTag.value;
    });
  }

  return result;
});

const availableTags = computed(() => {
  const tags = new Set<string>();
  taskStore.categories.forEach(c => { if (c.tag) tags.add(c.tag); });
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

    <!-- Search / Filter bar -->
    <div class="search-filter-bar">
      <input
        v-model="searchKeyword"
        type="text"
        placeholder="🔍 Search tasks…"
        class="search-input"
      />
      <select v-model="searchCategoryId" class="filter-select">
        <option value="">All Categories</option>
        <option v-for="cat in taskStore.categories" :key="cat.id" :value="cat.id">
          {{ cat.categoryName }}
        </option>
      </select>
      <select v-if="availableTags.length" v-model="searchTag" class="filter-select">
        <option value="">All Tags</option>
        <option v-for="tag in availableTags" :key="tag" :value="tag">{{ tag }}</option>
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
    <Transition name="slide-down">
      <div v-if="showForm" class="task-form card">
        <h3 class="form-title">✨ New Task</h3>
        <form @submit.prevent="handleCreateTask">
          <div class="form-group">
            <label for="newTaskName">Task Name *</label>
            <input
              id="newTaskName"
              v-model="newTaskName"
              type="text"
              placeholder="What needs to be done?"
              required
            />
          </div>
          <div class="form-row-3">
            <div class="form-group">
              <label for="newCategory">Category *</label>
              <select id="newCategory" v-model="selectedCategoryId" required>
                <option value="" disabled>Select…</option>
                <option v-for="cat in taskStore.categories" :key="cat.id" :value="cat.id">
                  {{ cat.categoryName }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label for="newPriority">Priority *</label>
              <select id="newPriority" v-model="selectedPriorityId" required>
                <option value="" disabled>Select…</option>
                <option v-for="prio in taskStore.priorities" :key="prio.id" :value="prio.id">
                  {{ prio.priorityName }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label for="newDueDate">Due Date</label>
              <input id="newDueDate" v-model="selectedDueDate" type="date" />
            </div>
          </div>
          <div v-if="formError" class="error-banner">
            <span class="error-icon">⚠️</span>
            <span>{{ formError }}</span>
          </div>
          <div class="form-actions">
            <button type="submit" :disabled="taskStore.loading" class="btn-primary">
              <span v-if="taskStore.loading" class="spinner"></span>
              Add Task
            </button>
            <button type="button" @click="showForm = false" class="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </Transition>

    <!-- Loading -->
    <div v-if="taskStore.loading && !editingTaskId" class="loading">
      <span class="empty-icon">⏳</span>
      <p>Loading your tasks…</p>
    </div>

    <!-- Error -->
    <div v-else-if="taskStore.error && !editingTaskId" class="error-state">
      ⚠️ {{ taskStore.error }}
    </div>

    <!-- Task list -->
    <div v-else class="task-list card">
      <div v-if="filteredTasks.length === 0" class="empty">
        <span class="empty-icon">📝</span>
        <p v-if="searchKeyword || searchCategoryId || searchTag">No tasks match your filters.</p>
        <p v-else>No tasks yet. Create your first task!</p>
      </div>

      <ul v-else>
        <li
          v-for="task in filteredTasks"
          :key="task.id"
          :class="{ 'task-completed': task.isCompleted }"
        >
          <!-- Edit mode -->
          <template v-if="editingTaskId === task.id">
            <div class="task-edit-form">
              <div class="form-group">
                <label>Task Name *</label>
                <input v-model="editTaskName" type="text" placeholder="Task name" />
              </div>
              <div class="form-row-3">
                <div class="form-group">
                  <label>Category *</label>
                  <select v-model="editCategoryId">
                    <option value="" disabled>Select…</option>
                    <option v-for="cat in taskStore.categories" :key="cat.id" :value="cat.id">
                      {{ cat.categoryName }}
                    </option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Priority *</label>
                  <select v-model="editPriorityId">
                    <option value="" disabled>Select…</option>
                    <option v-for="prio in taskStore.priorities" :key="prio.id" :value="prio.id">
                      {{ prio.priorityName }}
                    </option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Due Date</label>
                  <input v-model="editDueDate" type="date" />
                </div>
              </div>
              <div v-if="editError" class="error-banner">
                <span class="error-icon">⚠️</span>
                <span>{{ editError }}</span>
              </div>
              <div class="edit-actions">
                <button @click="saveEditTask" :disabled="taskStore.loading" class="btn-primary">
                  <span v-if="taskStore.loading" class="spinner"></span>
                  💾 Save
                </button>
                <button @click="cancelEditTask" class="btn-secondary">✕ Cancel</button>
              </div>
            </div>
          </template>

          <!-- View mode -->
          <template v-else>
            <div class="task-checkbox">
              <input
                type="checkbox"
                :checked="task.isCompleted"
                @change="handleToggleComplete(task.id)"
                :title="task.isCompleted ? 'Mark as pending' : 'Mark as complete'"
              />
            </div>

            <div class="task-content">
              <span class="task-name">{{ task.taskName }}</span>
              <div class="task-meta">
                <span class="meta-badge meta-badge--category">
                  📁 {{ getCategoryName(task.todoCategoryId) }}
                  <span v-if="getCategoryTag(task.todoCategoryId)" class="tag">
                    {{ getCategoryTag(task.todoCategoryId) }}
                  </span>
                </span>
                <span class="meta-badge meta-badge--priority">
                  ⚡ {{ getPriorityName(task.todoPriorityId) }}
                  <span v-if="getPriorityTag(task.todoPriorityId)" class="tag">
                    {{ getPriorityTag(task.todoPriorityId) }}
                  </span>
                </span>
                <span
                  v-if="task.dueDt"
                  class="meta-badge"
                  :class="isOverdue(task.dueDt) && !task.isCompleted ? 'meta-badge--overdue' : 'meta-badge--due'"
                >
                  📅 {{ formatDate(task.dueDt) }}
                  <span v-if="isOverdue(task.dueDt) && !task.isCompleted" class="overdue-label">Overdue</span>
                </span>
                <span v-if="task.isArchived" class="meta-badge meta-badge--archived">Archived</span>
              </div>
            </div>

            <div class="task-actions">
              <button @click="startEditTask(task)" class="btn-edit">✏️ Edit</button>
              <button @click="handleDeleteTask(task.id)" class="btn-danger">🗑️</button>
            </div>
          </template>
        </li>
      </ul>
    </div>

    <!-- Stats bar -->
    <div v-if="taskStore.tasks.length > 0" class="task-stats">
      <span>Total <strong>{{ taskStore.tasks.length }}</strong></span>
      <span>Pending <strong class="stat--pending">{{ taskStore.pendingTasks.length }}</strong></span>
      <span>Done <strong class="stat--done">{{ taskStore.completedTasks.length }}</strong></span>
    </div>
  </div>
</template>

<style scoped>
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}
.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}
</style>
