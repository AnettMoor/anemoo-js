<script setup lang="ts">
import { ref, onMounted, inject } from 'vue';
import { useTaskStore } from '@/stores';
import type { TodoPriority } from '@/types';
import '@/assets/css/priorities.css';

const taskStore = useTaskStore();

const toast = inject<{ show: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void }>('toast');
const confirmDialog = inject<(opts: { title?: string; message: string; confirmLabel?: string; danger?: boolean }) => Promise<boolean>>('confirm');

// New priority form
const showForm = ref(false);
const newPriorityName = ref('');
const newPriorityTag = ref('');
const formError = ref('');

// Edit state
const editingPriorityId = ref<string | null>(null);
const editPriorityName = ref('');
const editPriorityTag = ref('');
const editError = ref('');

onMounted(async () => {
  await taskStore.initialize();
});

// ── Create ──────────────────────────────────────────────────────────────────

async function handleCreatePriority() {
  formError.value = '';
  if (!newPriorityName.value.trim()) {
    formError.value = 'Priority name is required.';
    return;
  }

  const result = await taskStore.createPriority({
    id: crypto.randomUUID(),
    priorityName: newPriorityName.value.trim(),
    prioritySort: taskStore.priorities.length,
    tag: newPriorityTag.value.trim() || undefined,
  });

  if (result) {
    newPriorityName.value = '';
    newPriorityTag.value = '';
    showForm.value = false;
    toast?.show('Priority created!', 'success');
  } else {
    formError.value = taskStore.error ?? 'Failed to create priority.';
  }
}

// ── Edit ─────────────────────────────────────────────────────────────────────

function startEdit(prio: TodoPriority) {
  editingPriorityId.value = prio.id;
  editPriorityName.value = prio.priorityName;
  editPriorityTag.value = prio.tag ?? '';
  editError.value = '';
}

function cancelEdit() {
  editingPriorityId.value = null;
  editPriorityName.value = '';
  editPriorityTag.value = '';
  editError.value = '';
}

async function saveEdit() {
  editError.value = '';
  if (!editingPriorityId.value) return;
  if (!editPriorityName.value.trim()) {
    editError.value = 'Priority name is required.';
    return;
  }

  const existing = taskStore.priorities.find(p => p.id === editingPriorityId.value);
  const result = await taskStore.updatePriority(editingPriorityId.value, {
    id: editingPriorityId.value,
    priorityName: editPriorityName.value.trim(),
    prioritySort: existing?.prioritySort ?? 0,
    tag: editPriorityTag.value.trim() || undefined,
  });

  if (result) {
    cancelEdit();
    toast?.show('Priority updated!', 'success');
  } else {
    editError.value = taskStore.error ?? 'Failed to update priority.';
  }
}

// ── Delete ───────────────────────────────────────────────────────────────────

async function handleDeletePriority(id: string) {
  const confirmed = await confirmDialog?.({
    title: 'Delete Priority',
    message: 'Are you sure you want to delete this priority? Tasks using it may be affected.',
    confirmLabel: 'Delete',
    danger: true,
  });
  if (!confirmed) return;

  const ok = await taskStore.deletePriority(id);
  if (ok) {
    toast?.show('Priority deleted.', 'success');
  } else {
    toast?.show(taskStore.error ?? 'Failed to delete priority.', 'error');
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const PRIORITY_COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

function getPriorityColor(index: number): string {
  return PRIORITY_COLORS[index % PRIORITY_COLORS.length] ?? '#94a3b8';
}
</script>

<template>
  <div class="priorities-view">
    <header class="view-header">
      <h1>⚡ Priorities</h1>
      <button @click="showForm = !showForm" class="btn-secondary">
        {{ showForm ? '✕ Cancel' : '+ New Priority' }}
      </button>
    </header>

    <!-- New Priority Form -->
    <Transition name="slide-down">
      <div v-if="showForm" class="priority-form card">
        <h3 class="form-title">✨ New Priority</h3>
        <form @submit.prevent="handleCreatePriority">
          <div class="form-row-2">
            <div class="form-group">
              <label for="newPriorityName">Priority Name *</label>
              <input
                id="newPriorityName"
                v-model="newPriorityName"
                type="text"
                placeholder="e.g. High, Medium, Low…"
                required
              />
            </div>
            <div class="form-group">
              <label for="newPriorityTag">Tag (optional)</label>
              <input
                id="newPriorityTag"
                v-model="newPriorityTag"
                type="text"
                placeholder="e.g. critical, normal…"
              />
            </div>
          </div>
          <div v-if="formError" class="error-banner">
            <span class="error-icon">⚠️</span>
            <span>{{ formError }}</span>
          </div>
          <div class="form-actions">
            <button type="submit" :disabled="taskStore.loading" class="btn-primary">
              <span v-if="taskStore.loading" class="spinner"></span>
              Add Priority
            </button>
            <button type="button" @click="showForm = false" class="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </Transition>

    <!-- Loading -->
    <div v-if="taskStore.loading && !editingPriorityId" class="loading">
      <span class="empty-icon">⏳</span>
      <p>Loading priorities…</p>
    </div>

    <!-- Error -->
    <div v-else-if="taskStore.error && !editingPriorityId" class="error-state">
      ⚠️ {{ taskStore.error }}
    </div>

    <!-- Priority list -->
    <div v-else class="priority-list">
      <div v-if="taskStore.priorities.length === 0" class="empty">
        <span class="empty-icon">⚡</span>
        <p>No priorities yet. Create your first one!</p>
      </div>

      <div v-else class="priority-grid">
        <div
          v-for="(prio, index) in taskStore.priorities"
          :key="prio.id"
          class="priority-card card"
        >
          <!-- Edit mode -->
          <template v-if="editingPriorityId === prio.id">
            <div class="priority-edit-form">
              <div class="form-row-2">
                <div class="form-group">
                  <label>Priority Name *</label>
                  <input v-model="editPriorityName" type="text" placeholder="Priority name" />
                </div>
                <div class="form-group">
                  <label>Tag</label>
                  <input v-model="editPriorityTag" type="text" placeholder="Tag (optional)" />
                </div>
              </div>
              <div v-if="editError" class="error-banner">
                <span class="error-icon">⚠️</span>
                <span>{{ editError }}</span>
              </div>
              <div class="edit-actions">
                <button @click="saveEdit" :disabled="taskStore.loading" class="btn-primary">
                  <span v-if="taskStore.loading" class="spinner"></span>
                  💾 Save
                </button>
                <button @click="cancelEdit" class="btn-secondary">✕ Cancel</button>
              </div>
            </div>
          </template>

          <!-- View mode -->
          <template v-else>
            <div class="priority-card-body">
              <div
                class="priority-color-dot"
                :style="{ background: getPriorityColor(index) }"
              ></div>
              <div class="priority-info">
                <h3 class="priority-name">{{ prio.priorityName }}</h3>
                <div class="priority-meta">
                  <span v-if="prio.tag" class="priority-tag">{{ prio.tag }}</span>
                  <span class="priority-sort">Sort: {{ prio.prioritySort }}</span>
                </div>
              </div>
            </div>
            <div class="priority-actions">
              <button @click="startEdit(prio)" class="btn-edit">✏️ Edit</button>
              <button @click="handleDeletePriority(prio.id)" class="btn-danger">🗑️</button>
            </div>
          </template>
        </div>
      </div>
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
