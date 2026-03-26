'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTasks } from '@/context';
import type { TodoTaskCreate } from '@/types';
import '@/app/tasks.css';

export default function TasksPage() {
  const { 
    tasks, 
    categories, 
    priorities, 
    loading, 
    error,
    completedTasks,
    pendingTasks,
    createTask, 
    updateTask, 
    deleteTask, 
    toggleTaskComplete,
    initialize 
  } = useTasks();

  // Search/filter state
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchCategoryId, setSearchCategoryId] = useState('');
  const [searchTag, setSearchTag] = useState('');

  // Form state
  const [newTaskName, setNewTaskName] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedPriorityId, setSelectedPriorityId] = useState('');
  const [selectedDueDate, setSelectedDueDate] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  // Edit state
  const [editTaskName, setEditTaskName] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editPriorityId, setEditPriorityId] = useState('');
  const [editDueDate, setEditDueDate] = useState('');

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Set default selections if available
  useEffect(() => {
    if (categories.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(categories[0].id);
    }
    if (priorities.length > 0 && !selectedPriorityId) {
      setSelectedPriorityId(priorities[0].id);
    }
  }, [categories, priorities, selectedCategoryId, selectedPriorityId]);

  const handleCreateTask = async () => {
    if (!newTaskName.trim()) return;
    
    if (!selectedCategoryId || !selectedPriorityId) {
      alert('Please select a category and priority.');
      return;
    }
    
    const uuid = crypto.randomUUID();
    const now = new Date().toISOString();
    
    const task: TodoTaskCreate = {
      id: uuid,
      taskName: newTaskName.trim(),
      taskSort: tasks.length,
      createdDt: now,
      dueDt: selectedDueDate || undefined,
      isCompleted: false,
      isArchived: false,
      todoCategoryId: selectedCategoryId,
      todoPriorityId: selectedPriorityId,
      syncDt: now,
    };
    
    const result = await createTask(task);
    if (result) {
      setNewTaskName('');
      setSelectedDueDate('');
      setShowForm(false);
    }
  };

  const handleToggleComplete = async (id: string) => {
    await toggleTaskComplete(id);
  };

  const handleDeleteTask = async (id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      await deleteTask(id);
    }
  };

  const startEditTask = (task: any) => {
    setEditingTaskId(task.id);
    setEditTaskName(task.taskName);
    setEditCategoryId(task.todoCategoryId);
    setEditPriorityId(task.todoPriorityId);
    setEditDueDate(task.dueDt ? task.dueDt.split('T')[0] : '');
  };

  const cancelEditTask = () => {
    setEditingTaskId(null);
    setEditTaskName('');
    setEditCategoryId('');
    setEditPriorityId('');
    setEditDueDate('');
  };

  const saveEditTask = async () => {
    if (!editingTaskId || !editTaskName.trim()) return;
    
    if (!editCategoryId || !editPriorityId) {
      alert('Please select a category and priority.');
      return;
    }
    
    const task: TodoTaskCreate = {
      id: editingTaskId,
      taskName: editTaskName.trim(),
      todoCategoryId: editCategoryId,
      todoPriorityId: editPriorityId,
      dueDt: editDueDate || undefined,
    };
    
    const result = await updateTask(editingTaskId, task);
    if (result) {
      cancelEditTask();
    }
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-GB');
  };

  const getCategoryName = (categoryId: string): string => {
    const category = categories.find(c => c.id === categoryId);
    return category?.categoryName || 'No Category';
  };

  const getCategoryTag = (categoryId: string): string | undefined => {
    const category = categories.find(c => c.id === categoryId);
    return category?.tag;
  };

  const getPriorityName = (priorityId: string): string => {
    const priority = priorities.find(p => p.id === priorityId);
    return priority?.priorityName || 'No Priority';
  };

  const getPriorityTag = (priorityId: string): string | undefined => {
    const priority = priorities.find(p => p.id === priorityId);
    return priority?.tag;
  };

  // Filtered tasks based on search criteria
  const filteredTasks = useMemo(() => {
    let result = tasks;
    
    // Filter by keyword
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase().trim();
      result = result.filter(task => 
        task.taskName.toLowerCase().includes(keyword)
      );
    }
    
    // Filter by category
    if (searchCategoryId) {
      result = result.filter(task => 
        task.todoCategoryId === searchCategoryId
      );
    }
    
    // Filter by tag
    if (searchTag) {
      result = result.filter(task => {
        const category = categories.find(c => c.id === task.todoCategoryId);
        return category?.tag === searchTag;
      });
    }
    
    return result;
  }, [tasks, searchKeyword, searchCategoryId, searchTag, categories]);

  // Get unique tags from categories
  const availableTags = useMemo(() => {
    const tags = new Set<string>();
    categories.forEach(cat => {
      if (cat.tag) {
        tags.add(cat.tag);
      }
    });
    return Array.from(tags);
  }, [categories]);

  const clearFilters = () => {
    setSearchKeyword('');
    setSearchCategoryId('');
    setSearchTag('');
  };

  return (
    <div className="tasks-view">
      <header className="view-header">
        <h1>✓ My Tasks</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-secondary">
          {showForm ? '✕ Cancel' : '+ New Task'}
        </button>
      </header>
      
      {/* Search/Filter Bar */}
      <div className="search-filter-bar">
        <input
          type="text"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          placeholder="🔍 Search tasks..."
          className="search-input"
        />
        <select 
          value={searchCategoryId} 
          onChange={(e) => setSearchCategoryId(e.target.value)}
          className="filter-select"
        >
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>
              {cat.categoryName}
            </option>
          ))}
        </select>
        <select 
          value={searchTag} 
          onChange={(e) => setSearchTag(e.target.value)}
          className="filter-select"
        >
          <option value="">All Tags</option>
          {availableTags.map(tag => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
        {(searchKeyword || searchCategoryId || searchTag) && (
          <button onClick={clearFilters} className="btn-clear">
            ✕ Clear
          </button>
        )}
      </div>
      
      {/* New Task Form */}
      {showForm && (
        <div className="task-form">
          <form onSubmit={(e) => { e.preventDefault(); handleCreateTask(); }}>
            <input
              type="text"
              value={newTaskName}
              onChange={(e) => setNewTaskName(e.target.value)}
              placeholder="What needs to be done?"
              required
            />
            <select 
              value={selectedCategoryId} 
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              required
            >
              <option value="" disabled>Select Category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.categoryName}
                </option>
              ))}
            </select>
            <select 
              value={selectedPriorityId} 
              onChange={(e) => setSelectedPriorityId(e.target.value)}
              required
            >
              <option value="" disabled>Select Priority</option>
              {priorities.map(prio => (
                <option key={prio.id} value={prio.id}>
                  {prio.priorityName}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={selectedDueDate}
              onChange={(e) => setSelectedDueDate(e.target.value)}
              className="date-input"
            />
            <button type="submit" disabled={loading} className="btn-primary">
              Add Task
            </button>
          </form>
        </div>
      )}
      
      {/* Loading State */}
      {loading && (
        <div className="loading">
          <span className="empty-icon">⏳</span>
          <p>Loading your tasks...</p>
        </div>
      )}
      
      {/* Error State */}
      {error && (
        <div className="error">
          ⚠️ {error}
        </div>
      )}
      
      {/* Task List */}
      <div className="task-list">
        {filteredTasks.length === 0 ? (
          <div className="empty">
            <span className="empty-icon">📝</span>
            <p>{searchKeyword || searchCategoryId || searchTag ? 'No tasks match your filters.' : 'No tasks yet. Create your first task!'}</p>
          </div>
        ) : (
          <ul>
            {filteredTasks.map(task => (
              <li key={task.id} className={task.isCompleted ? 'completed' : ''}>
                {/* Edit Mode */}
                {editingTaskId === task.id ? (
                  <div className="task-edit-form">
                    <input
                      type="text"
                      value={editTaskName}
                      onChange={(e) => setEditTaskName(e.target.value)}
                      placeholder="Task name"
                      required
                    />
                    <select 
                      value={editCategoryId} 
                      onChange={(e) => setEditCategoryId(e.target.value)}
                      required
                    >
                      <option value="" disabled>Select Category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {cat.categoryName}
                        </option>
                      ))}
                    </select>
                    <select 
                      value={editPriorityId} 
                      onChange={(e) => setEditPriorityId(e.target.value)}
                      required
                    >
                      <option value="" disabled>Select Priority</option>
                      {priorities.map(prio => (
                        <option key={prio.id} value={prio.id}>
                          {prio.priorityName}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                      className="date-input"
                    />
                    <div className="edit-actions">
                      <button onClick={saveEditTask} disabled={loading} className="btn-primary">
                        💾 Save
                      </button>
                      <button onClick={cancelEditTask} className="btn-secondary">
                        ✕ Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  /* View Mode */
                  <>
                    <div className="task-checkbox">
                      <input
                        type="checkbox"
                        checked={task.isCompleted}
                        onChange={() => handleToggleComplete(task.id)}
                      />
                    </div>
                    
                    <div className="task-content">
                      <span className="task-name">{task.taskName}</span>
                      <span className="task-meta">
                        <span className="category-tag" title={'Category: ' + getCategoryName(task.todoCategoryId)}>
                          📁 {getCategoryName(task.todoCategoryId)}
                          {getCategoryTag(task.todoCategoryId) && (
                            <span className="tag">{getCategoryTag(task.todoCategoryId)}</span>
                          )}
                        </span>
                        <span className="priority-tag" title={'Priority: ' + getPriorityName(task.todoPriorityId)}>
                          ⚡ {getPriorityName(task.todoPriorityId)}
                          {getPriorityTag(task.todoPriorityId) && (
                            <span className="tag">{getPriorityTag(task.todoPriorityId)}</span>
                          )}
                        </span>
                        {task.dueDt && (
                          <span className="due-date">
                            📅 {formatDate(task.dueDt)}
                          </span>
                        )}
                        {task.isArchived && <span className="archived">Archived</span>}
                      </span>
                    </div>
                    
                    <div className="task-actions">
                      <button onClick={() => startEditTask(task)} className="btn-edit">
                        ✏️ Edit
                      </button>
                      <button onClick={() => handleDeleteTask(task.id)} className="btn-danger">
                        🗑️ Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      
      {/* Stats */}
      {tasks.length > 0 && (
        <div className="task-stats">
          <span>Total: <span className="count">{tasks.length}</span></span>
          <span>Completed: <span className="count">{completedTasks.length}</span></span>
          <span>Pending: <span className="count">{pendingTasks.length}</span></span>
        </div>
      )}
    </div>
  );
}
