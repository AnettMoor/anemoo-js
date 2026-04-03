<script setup lang="ts">
import { ref } from 'vue';

interface DialogOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

const visible = ref(false);
const options = ref<DialogOptions>({ message: '' });
let resolvePromise: ((value: boolean) => void) | null = null;

/**
 * Show the dialog and return a Promise that resolves to true (confirmed)
 * or false (cancelled).
 */
function confirm(opts: DialogOptions): Promise<boolean> {
  options.value = opts;
  visible.value = true;
  return new Promise<boolean>((resolve) => {
    resolvePromise = resolve;
  });
}

function handleConfirm(): void {
  visible.value = false;
  resolvePromise?.(true);
}

function handleCancel(): void {
  visible.value = false;
  resolvePromise?.(false);
}

defineExpose({ confirm });
</script>

<template>
  <Teleport to="body">
    <Transition name="dialog">
      <div v-if="visible" class="dialog-overlay" @click.self="handleCancel">
        <div class="dialog-box" role="dialog" aria-modal="true">
          <h3 class="dialog-title">{{ options.title ?? 'Confirm' }}</h3>
          <p class="dialog-message">{{ options.message }}</p>
          <div class="dialog-actions">
            <button class="dialog-btn dialog-btn--cancel" @click="handleCancel">
              {{ options.cancelLabel ?? 'Cancel' }}
            </button>
            <button
              class="dialog-btn"
              :class="options.danger ? 'dialog-btn--danger' : 'dialog-btn--confirm'"
              @click="handleConfirm"
            >
              {{ options.confirmLabel ?? 'Confirm' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9998;
  padding: 1rem;
}

.dialog-box {
  background: white;
  border-radius: 14px;
  padding: 2rem;
  max-width: 420px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.dialog-title {
  margin: 0 0 0.75rem;
  font-size: 1.15rem;
  font-weight: 700;
  color: #1e293b;
}

.dialog-message {
  margin: 0 0 1.75rem;
  color: #475569;
  font-size: 0.95rem;
  line-height: 1.6;
}

.dialog-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
}

.dialog-btn {
  padding: 0.625rem 1.25rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: all 0.2s ease;
}

.dialog-btn--cancel {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #e2e8f0;
}

.dialog-btn--cancel:hover {
  background: #e2e8f0;
}

.dialog-btn--confirm {
  background: linear-gradient(135deg, #42b883 0%, #359268 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(66, 184, 131, 0.3);
}

.dialog-btn--confirm:hover {
  box-shadow: 0 4px 14px rgba(66, 184, 131, 0.4);
  transform: translateY(-1px);
}

.dialog-btn--danger {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
}

.dialog-btn--danger:hover {
  box-shadow: 0 4px 14px rgba(239, 68, 68, 0.4);
  transform: translateY(-1px);
}

/* Transition */
.dialog-enter-active,
.dialog-leave-active {
  transition: all 0.25s ease;
}

.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;
}

.dialog-enter-from .dialog-box,
.dialog-leave-to .dialog-box {
  transform: scale(0.92) translateY(-10px);
}
</style>
