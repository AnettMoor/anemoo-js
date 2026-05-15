'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTasks } from '@/context'; //context
import { useToast } from '@/components/Toast';
import { useConfirm } from '@/components/ConfirmDialog';
import type { TodoTask, TodoTaskCreate } from '@/types';
import '@/app/tasks.css';

//declare and default export the taskspage component
export default function TasksPage() {
  //context state
  const {
    tasks, categories, priorities,
    loading, error,
    pendingTasks, completedTasks,
    initialize, createTask, updateTask, deleteTask, toggleTaskComplete,
  } = useTasks(); //wire context to get state and functions, top lvl of a page
  const toast = useToast();
  const confirm = useConfirm();

  // LOCAL STATE DECLARATIONS, initialize as empty strings
  // Search/filter state
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchCategoryId, setSearchCategoryId] = useState('');
  const [searchTag, setSearchTag] = useState('');

  // New task form state
  const [showForm, setShowForm] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedPriorityId, setSelectedPriorityId] = useState('');
  const [selectedDueDate, setSelectedDueDate] = useState('');
  const [formError, setFormError] = useState('');

  // Edit state
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskName, setEditTaskName] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editPriorityId, setEditPriorityId] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editError, setEditError] = useState('');

  //initialization, runs on mount (and when initialize reference changes)
  //call initialize to fetch tasks, categories and priorities from the backend api
  useEffect(() => {
    initialize();
  }, [initialize]);

  // auto pre-select first available category & priority once data loads
  useEffect(() => {
    if (categories.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(categories[0].id);
    }
    if (priorities.length > 0 && !selectedPriorityId) {
      setSelectedPriorityId(priorities[0].id);
    }
  //rerun when dependencies change
  }, [categories, priorities, selectedCategoryId, selectedPriorityId]);

  // ── Create ──────────────────────────────────────────────────
  const handleCreateTask = async () => {
    setFormError(''); //clear previous error
    if (!newTaskName.trim()) {
      setFormError('Task name is required.');
      return;
    }
    if (!selectedCategoryId) {
      setFormError('Please select a category.');
      return;
    }
    if (!selectedPriorityId) {
      setFormError('Please select a priority.');
      return;
    }

    //build new task object
    const now = new Date().toISOString();
    const task: TodoTaskCreate = {
      id: crypto.randomUUID(),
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

    //call context which calls api
    const result = await createTask(task);
    //sucess : clear form, hide it and show toast
    if (result) {
      setNewTaskName('');
      setSelectedDueDate('');
      setShowForm(false);
      toast.show('Task created!', 'success');
    //error
    } else {
      setFormError(error ?? 'Failed to create task.');
    }
  };

  // ── Toggle complete ─────────────────────────────────────────
  //call context function to toggle complete status, which calls api and updates state
  const handleToggleComplete = async (id: string) => {
    await toggleTaskComplete(id);
  };

  // ── Delete ──────────────────────────────────────────────────
  const handleDeleteTask = async (id: string) => {
    const confirmed = await confirm({
      title: 'Delete Task',
      message: 'Are you sure you want to delete this task? This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!confirmed) return;

    const ok = await deleteTask(id);
    if (ok) {
      toast.show('Task deleted.', 'success');
    } else {
      toast.show(error ?? 'Failed to delete task.', 'error');
    }
  };

  // ── Edit ────────────────────────────────────────────────────
  // populate edit form with task data and show it
  const startEditTask = (task: TodoTask) => {
    setEditingTaskId(task.id);
    setEditTaskName(task.taskName);
    setEditCategoryId(task.todoCategoryId);
    setEditPriorityId(task.todoPriorityId);
    setEditDueDate(task.dueDt ? (task.dueDt.split('T')[0] ?? '') : '');
    setEditError('');
  };

  const cancelEditTask = () => {
    setEditingTaskId(null);
    setEditTaskName('');
    setEditCategoryId('');
    setEditPriorityId('');
    setEditDueDate('');
    setEditError('');
  };

  const saveEditTask = async () => {
    setEditError('');
    if (!editingTaskId) return;
    if (!editTaskName.trim()) {
      setEditError('Task name is required.');
      return;
    }
    if (!editCategoryId) {
      setEditError('Please select a category.');
      return;
    }
    if (!editPriorityId) {
      setEditError('Please select a priority.');
      return;
    }

    // Preserve all existing server-side fields
    const existing = tasks.find(t => t.id === editingTaskId);
    if (!existing) return;

    //build updated task object with new values, merging edited fields with originals
    const now = new Date().toISOString();
    const task: TodoTaskCreate = {
      id: editingTaskId,
      taskName: editTaskName.trim(),
      taskSort: existing.taskSort,
      createdDt: existing.createdDt,
      dueDt: editDueDate || undefined,
      isCompleted: existing.isCompleted,
      isArchived: existing.isArchived,
      todoCategoryId: editCategoryId,
      todoPriorityId: editPriorityId,
      syncDt: now,
    };

    try {
      await updateTask(editingTaskId, task);
      cancelEditTask();
      toast.show('Task updated!', 'success');
    } catch (e) {
      setEditError(e instanceof Error ? e.message : 'Failed to update task.');
    }
  };

  // ── Helpers ─────────────────────────────────────────────────
  const formatDate = (dateString: string | undefined): string => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-GB');
  };

  const isOverdue = (dueDt: string | undefined): boolean => {
    if (!dueDt) return false;
    return new Date(dueDt) < new Date();
  };

  const getCategoryName = useCallback((id: string): string => {
    return categories.find(c => c.id === id)?.categoryName ?? 'No Category';
  }, [categories]);

  const getCategoryTag = useCallback((id: string): string | undefined => {
    return categories.find(c => c.id === id)?.tag;
  }, [categories]);

  const getPriorityName = useCallback((id: string): string => {
    return priorities.find(p => p.id === id)?.priorityName ?? 'No Priority';
  }, [priorities]);

  const getPriorityTag = useCallback((id: string): string | undefined => {
    return priorities.find(p => p.id === id)?.tag;
  }, [priorities]);

  // ── Filtering ───────────────────────────────────────────────
  // a memoized computed value that filters tasks based on search keyword, selected category and tag
  //usememo = recalculate only when dependencies change
  const filteredTasks = useMemo(() => {
    let result = tasks;

    if (searchKeyword.trim()) {
      const kw = searchKeyword.toLowerCase().trim();
      result = result.filter(t => t.taskName.toLowerCase().includes(kw));
    }
    if (searchCategoryId) {
      result = result.filter(t => t.todoCategoryId === searchCategoryId);
    }
    if (searchTag) {
      result = result.filter(t => {
        const cat = categories.find(c => c.id === t.todoCategoryId);
        return cat?.tag === searchTag;
      });
    }

    return result;
  }, [tasks, searchKeyword, searchCategoryId, searchTag, categories]);

  // collect unique tags from categories for tag filter dropdown
  // memoize - recalculate only when categories change
  const availableTags = useMemo(() => {
    const tags = new Set<string>();
    categories.forEach(c => { if (c.tag) tags.add(c.tag); });
    return Array.from(tags);
  }, [categories]);

  const clearFilters = () => {
    setSearchKeyword('');
    setSearchCategoryId('');
    setSearchTag('');
  };

  const hasFilters = searchKeyword || searchCategoryId || searchTag;

  return (
    <div className="tasks-view">
      <header className="view-header">
        <h1>✓ My Tasks</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-secondary">
          {showForm ? '✕ Cancel' : '+ New Task'}
        </button>
      </header>

      {/* Search / Filter bar */}
      <div className="search-filter-bar">
        <input
          type="text"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          placeholder="🔍 Search tasks…"
          className="search-input"
        />
        <select
          value={searchCategoryId}
          onChange={(e) => setSearchCategoryId(e.target.value)}
          className="filter-select"
        >
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.categoryName}</option>
          ))}
        </select>
        {availableTags.length > 0 && (
          <select
            value={searchTag}
            onChange={(e) => setSearchTag(e.target.value)}
            className="filter-select"
          >
            <option value="">All Tags</option>
            {availableTags.map(tag => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>
        )}
        {hasFilters && (
          <button onClick={clearFilters} className="btn-clear">
            ✕ Clear
          </button>
        )}
      </div>

      {/* New Task Form */}
      {showForm && (
        <div className="task-form card">
          <h3 className="form-title">✨ New Task</h3>
          <form onSubmit={(e) => { e.preventDefault(); handleCreateTask(); }}>
            <div className="form-group">
              <label htmlFor="newTaskName">Task Name *</label>
              <input
                id="newTaskName"
                type="text"
                value={newTaskName}
                onChange={(e) => setNewTaskName(e.target.value)}
                placeholder="What needs to be done?"
                required
              />
            </div>
            <div className="form-row-3">
              <div className="form-group">
                <label htmlFor="newCategory">Category *</label>
                <select
                  id="newCategory"
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  required
                >
                  <option value="" disabled>Select…</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.categoryName}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="newPriority">Priority *</label>
                <select
                  id="newPriority"
                  value={selectedPriorityId}
                  onChange={(e) => setSelectedPriorityId(e.target.value)}
                  required
                >
                  <option value="" disabled>Select…</option>
                  {priorities.map(prio => (
                    <option key={prio.id} value={prio.id}>{prio.priorityName}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="newDueDate">Due Date</label>
                <input
                  id="newDueDate"
                  type="date"
                  value={selectedDueDate}
                  onChange={(e) => setSelectedDueDate(e.target.value)}
                />
              </div>
            </div>
            {formError && (
              <div className="error-banner">
                <span className="error-icon">⚠️</span>
                <span>{formError}</span>
              </div>
            )}
            <div className="form-actions">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading && <span className="spinner"></span>}
                Add Task
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loading */}
      {loading && !editingTaskId && (
        <div className="loading">
          <span className="empty-icon">⏳</span>
          <p>Loading your tasks…</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && !editingTaskId && (
        <div className="error-state">
          ⚠️ {error}
        </div>
      )}

      {/* Task list */}
      {!loading && !error && (
        <div className="task-list card">
          {filteredTasks.length === 0 ? (
            <div className="empty">
              <span className="empty-icon">📝</span>
              {hasFilters ? (
                <p>No tasks match your filters.</p>
              ) : (
                <p>No tasks yet. Create your first task!</p>
              )}
            </div>
          ) : (
            <ul>
              {filteredTasks.map(task => (
                <li key={task.id} className={task.isCompleted ? 'task-completed' : ''}>
                  {/* Edit mode */}
                  {editingTaskId === task.id ? (
                    <div className="task-edit-form">
                      <div className="form-group">
                        <label>Task Name *</label>
                        <input
                          type="text"
                          value={editTaskName}
                          onChange={(e) => setEditTaskName(e.target.value)}
                          placeholder="Task name"
                        />
                      </div>
                      <div className="form-row-3">
                        <div className="form-group">
                          <label>Category *</label>
                          <select
                            value={editCategoryId}
                            onChange={(e) => setEditCategoryId(e.target.value)}
                          >
                            <option value="" disabled>Select…</option>
                            {categories.map(cat => (
                              <option key={cat.id} value={cat.id}>{cat.categoryName}</option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Priority *</label>
                          <select
                            value={editPriorityId}
                            onChange={(e) => setEditPriorityId(e.target.value)}
                          >
                            <option value="" disabled>Select…</option>
                            {priorities.map(prio => (
                              <option key={prio.id} value={prio.id}>{prio.priorityName}</option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Due Date</label>
                          <input
                            type="date"
                            value={editDueDate}
                            onChange={(e) => setEditDueDate(e.target.value)}
                          />
                        </div>
                      </div>
                      {editError && (
                        <div className="error-banner">
                          <span className="error-icon">⚠️</span>
                          <span>{editError}</span>
                        </div>
                      )}
                      <div className="edit-actions">
                        <button onClick={saveEditTask} disabled={loading} className="btn-primary">
                          {loading && <span className="spinner"></span>}
                          💾 Save
                        </button>
                        <button onClick={cancelEditTask} className="btn-secondary">✕ Cancel</button>
                      </div>
                    </div>
                  ) : (
                    /* View mode */
                    <>
                      <div className="task-checkbox">
                        <input
                          type="checkbox"
                          checked={task.isCompleted}
                          onChange={() => handleToggleComplete(task.id)}
                          title={task.isCompleted ? 'Mark as pending' : 'Mark as complete'}
                        />
                      </div>

                      <div className="task-content">
                        <span className="task-name">{task.taskName}</span>
                        <div className="task-meta">
                          <span className="meta-badge meta-badge--category">
                            📁 {getCategoryName(task.todoCategoryId)}
                            {getCategoryTag(task.todoCategoryId) && (
                              <span className="tag">{getCategoryTag(task.todoCategoryId)}</span>
                            )}
                          </span>
                          <span className="meta-badge meta-badge--priority">
                            ⚡ {getPriorityName(task.todoPriorityId)}
                            {getPriorityTag(task.todoPriorityId) && (
                              <span className="tag">{getPriorityTag(task.todoPriorityId)}</span>
                            )}
                          </span>
                          {task.dueDt && (
                            <span
                              className={`meta-badge ${
                                isOverdue(task.dueDt) && !task.isCompleted
                                  ? 'meta-badge--overdue'
                                  : 'meta-badge--due'
                              }`}
                            >
                              📅 {formatDate(task.dueDt)}
                              {isOverdue(task.dueDt) && !task.isCompleted && (
                                <span className="overdue-label">Overdue</span>
                              )}
                            </span>
                          )}
                          {task.isArchived && (
                            <span className="meta-badge meta-badge--archived">Archived</span>
                          )}
                        </div>
                      </div>

                      <div className="task-actions">
                        <button onClick={() => startEditTask(task)} className="btn-edit">✏️ Edit</button>
                        <button onClick={() => handleDeleteTask(task.id)} className="btn-danger">🗑️</button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Stats bar */}
      {tasks.length > 0 && (
        <div className="task-stats">
          <span>Total <strong>{tasks.length}</strong></span>
          <span>Pending <strong className="stat--pending">{pendingTasks.length}</strong></span>
          <span>Done <strong className="stat--done">{completedTasks.length}</strong></span>
        </div>
      )}
    </div>
  );
}
