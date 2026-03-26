'use client';

import { useState, useEffect } from 'react';
import { useTasks } from '@/context';
import type { TodoPriorityCreate } from '@/types';
import '@/app/priorities.css';

export default function PrioritiesPage() {
  const { priorities, tasks, loading, error, fetchPriorities, fetchTasks, createPriority, updatePriority, deletePriority } = useTasks();

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<TodoPriorityCreate>({
    priorityName: '',
    prioritySort: 0,
    tag: ''
  });

  useEffect(() => {
    Promise.all([
      fetchPriorities(),
      fetchTasks(),
    ]);
  }, [fetchPriorities, fetchTasks]);

  const resetForm = () => {
    setFormData({
      priorityName: '',
      prioritySort: 0,
      tag: ''
    });
    setIsEditing(false);
    setEditingId(null);
    setShowForm(false);
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (priority: { id: string; priorityName: string; prioritySort: number; tag?: string }) => {
    setFormData({
      priorityName: priority.priorityName,
      prioritySort: priority.prioritySort,
      tag: priority.tag || ''
    });
    setEditingId(priority.id);
    setIsEditing(true);
    setShowForm(true);
  };

  const handleSubmit = async () => {
    if (!formData.priorityName.trim()) {
      return;
    }

    if (isEditing && editingId) {
      await updatePriority(editingId, formData);
    } else {
      await createPriority(formData);
    }
    
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this priority?')) {
      return;
    }
    
    const relatedTasks = tasks.filter(t => t.todoPriorityId === id);
    if (relatedTasks.length > 0) {
      alert(`Cannot delete this priority because it has ${relatedTasks.length} task(s) associated with it. Please delete or reassign the tasks first.`);
      return;
    }
    
    const result = await deletePriority(id);
    if (!result) {
      alert('Failed to delete priority. ' + (error || 'Please try again.'));
    }
  };

  const cancelForm = () => {
    resetForm();
  };

  return (
    <div className="priorities-view">
      <header className="view-header">
        <h1>⚡ Priorities</h1>
        {!showForm && (
          <button onClick={openCreateForm} className="btn-primary">
            + Add Priority
          </button>
        )}
      </header>
      
      {/* Error Message */}
      {error && (
        <div className="error">
          ⚠️ {error}
        </div>
      )}
      
      {/* Form */}
      {showForm && (
        <div className="priority-form">
          <h3>{isEditing ? '✏️ Edit Priority' : '✨ New Priority'}</h3>
          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
            <div className="form-group">
              <label htmlFor="priorityName">Priority Name *</label>
              <input 
                id="priorityName" 
                type="text" 
                value={formData.priorityName}
                onChange={(e) => setFormData({ ...formData, priorityName: e.target.value })}
                required 
                placeholder="e.g., High, Medium, Low"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="prioritySort">Sort Order</label>
              <input 
                id="prioritySort" 
                type="number" 
                value={formData.prioritySort}
                onChange={(e) => setFormData({ ...formData, prioritySort: parseInt(e.target.value) || 0 })}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="tag">Tag</label>
              <input 
                id="tag" 
                type="text" 
                value={formData.tag || ''}
                onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                placeholder="Optional tag"
              />
            </div>
            
            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {isEditing ? '✓ Update' : '+ Create'}
              </button>
              <button type="button" onClick={cancelForm} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
      
      {/* Loading State */}
      {loading && (
        <div className="loading">
          <span className="empty-icon">⏳</span>
          <p>Loading priorities...</p>
        </div>
      )}
      
      {/* Priority List */}
      <div className="priority-list">
        {priorities.length === 0 ? (
          <div className="empty">
            <span className="empty-icon">🎯</span>
            <p>No priorities found.</p>
            <button onClick={openCreateForm} className="btn-primary">
              Create your first priority
            </button>
          </div>
        ) : (
          <ul>
            {priorities.map(priority => (
              <li key={priority.id}>
                <div className="priority-content">
                  <span className="priority-icon">⚡</span>
                  <span className="priority-name">{priority.priorityName}</span>
                  <span className="priority-meta">
                    <span>Sort: {priority.prioritySort}</span>
                    {priority.tag && <span className="tag">{priority.tag}</span>}
                  </span>
                </div>
                <div className="priority-actions">
                  <button onClick={() => openEditForm(priority)} className="btn-edit">
                    ✏️ Edit
                  </button>
                  <button onClick={() => handleDelete(priority.id)} className="btn-delete">
                    🗑️ Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
