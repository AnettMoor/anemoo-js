<script setup lang="ts">
import { ref } from 'vue';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

const toasts = ref<Toast[]>([]);
let nextId = 0;

function show(message: string, type: ToastType = 'info', durationMs = 3500): void {
  const id = ++nextId; //create unique id for each toast, use pre increment so first toast gets id1 [syntactic choice, can start t 0 as well]
  toasts.value.push({ id, message, type });
  setTimeout(() => dismiss(id), durationMs);
}

function dismiss(id: number): void {
  //find and remove specific toast
  const idx = toasts.value.findIndex(t => t.id === id);
  if (idx !== -1) toasts.value.splice(idx, 1);
}

// Expose show() so parent components can call it via template ref
defineExpose({ show });
</script>

<template>
  <Teleport to="body">
    <div class="toast-container" aria-live="polite" aria-atomic="false">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="toast"
          :class="`toast--${toast.type}`"
          role="alert"
          @click="dismiss(toast.id)"
        >
          <span class="toast-icon">
            <template v-if="toast.type === 'success'">✓</template>
            <template v-else-if="toast.type === 'error'">✕</template>
            <template v-else-if="toast.type === 'warning'">⚠</template>
            <template v-else>ℹ</template>
          </span>
          <span class="toast-message">{{ toast.message }}</span>
          <button class="toast-close" @click.stop="dismiss(toast.id)" aria-label="Dismiss">×</button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-container {
  position: fixed;
  bottom: 1.5rem;
  right: 1.5rem;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 380px;
  width: calc(100vw - 3rem);
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  border-radius: 10px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  line-height: 1.4;
  border-left: 4px solid transparent;
}

.toast--success {
  background: #f0fdf4;
  color: #166534;
  border-left-color: #22c55e;
}

.toast--error {
  background: #fef2f2;
  color: #991b1b;
  border-left-color: #ef4444;
}

.toast--warning {
  background: #fffbeb;
  color: #92400e;
  border-left-color: #f59e0b;
}

.toast--info {
  background: #eff6ff;
  color: #1e40af;
  border-left-color: #3b82f6;
}

.toast-icon {
  font-size: 1rem;
  flex-shrink: 0;
  font-weight: 700;
  margin-top: 0.05rem;
}

.toast-message {
  flex: 1;
}

.toast-close {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.1rem;
  line-height: 1;
  opacity: 0.6;
  padding: 0;
  color: inherit;
  flex-shrink: 0;
}

.toast-close:hover {
  opacity: 1;
}

/* Transition animations */
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
