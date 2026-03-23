import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/services';
import type { ListItem, ListItemCreate } from '@/types';

export const useListStore = defineStore('list', () => {
  // State
  const items = ref<ListItem[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const completedItems = computed(() => items.value.filter(item => item.completed));
  const pendingItems = computed(() => items.value.filter(item => !item.completed));
  const totalCount = computed(() => items.value.length);

  // Actions
  async function fetchItems(): Promise<void> {
    loading.value = true;
    error.value = null;
    
    try {
      items.value = await api.getListItems();
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch items';
    } finally {
      loading.value = false;
    }
  }

  async function createItem(item: ListItemCreate): Promise<ListItem | null> {
    loading.value = true;
    error.value = null;
    
    try {
      const created = await api.createListItem(item);
      items.value.push(created);
      return created;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to create item';
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function updateItem(id: string, item: ListItemCreate): Promise<ListItem | null> {
    loading.value = true;
    error.value = null;
    
    try {
      const updated = await api.updateListItem(id, item);
      const index = items.value.findIndex(i => i.id === id);
      if (index !== -1) {
        items.value[index] = updated;
      }
      return updated;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to update item';
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function deleteItem(id: string): Promise<boolean> {
    loading.value = true;
    error.value = null;
    
    try {
      await api.deleteListItem(id);
      items.value = items.value.filter(i => i.id !== id);
      return true;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to delete item';
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function toggleComplete(id: string): Promise<void> {
    const item = items.value.find(i => i.id === id);
    if (item) {
      await updateItem(id, { ...item, completed: !item.completed });
    }
  }

  return {
    // State
    items,
    loading,
    error,
    // Getters
    completedItems,
    pendingItems,
    totalCount,
    // Actions
    fetchItems,
    createItem,
    updateItem,
    deleteItem,
    toggleComplete,
  };
});
