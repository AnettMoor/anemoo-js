<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useTaskStore } from '@/stores';

const taskStore = useTaskStore();

onMounted(() => {
  taskStore.fetchPriorities();
});
</script>

<template>
  <div class="priorities-view">
    <header class="view-header">
      <h1>Todo Priorities</h1>
    </header>
    
    <!-- Loading State -->
    <div v-if="taskStore.loading" class="loading">
      Loading priorities...
    </div>
    
    <!-- Priority List -->
    <div v-else class="priority-list">
      <div v-if="taskStore.priorities.length === 0" class="empty">
        <p>No priorities found.</p>
      </div>
      
      <ul v-else>
        <li v-for="priority in taskStore.priorities" :key="priority.id">
          <div class="priority-content">
            <span class="priority-name">{{ priority.priorityName }}</span>
            <span class="priority-meta">
              <span>Sort: {{ priority.prioritySort }}</span>
              <span v-if="priority.tag" class="tag">{{ priority.tag }}</span>
            </span>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.priorities-view {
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

.loading,
.empty {
  text-align: center;
  padding: 2rem;
  color: #666;
}

.priority-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.priority-list li {
  display: flex;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #eee;
}

.priority-content {
  flex: 1;
}

.priority-name {
  font-size: 1rem;
  color: #333;
  font-weight: 500;
}

.priority-meta {
  display: block;
  font-size: 0.85rem;
  color: #999;
  margin-top: 0.25rem;
}

.tag {
  background: #e8f8f0;
  color: #42b883;
  padding: 0.125rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  margin-left: 0.5rem;
}
</style>
