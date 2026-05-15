'use client';

import { useState, useEffect } from 'react';
import { useTasks } from '@/context';
import { useToast } from '@/components/Toast';
import { useConfirm } from '@/components/ConfirmDialog';
import '@/app/priorities.css';

const PRIORITY_COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

function getPriorityColor(index: number): string {
  return PRIORITY_COLORS[index % PRIORITY_COLORS.length] ?? '#94a3b8';
}

export default function PrioritiesPage() {
  const { priorities, loading, error, initialize, createPriority, updatePriority, deletePriority } = useTasks();
  const toast = useToast();
  const confirm = useConfirm();

  // New priority form
  const [showForm, setShowForm] = useState(false);
  const [newPriorityName, setNewPriorityName] = useState('');
  const [newPriorityTag, setNewPriorityTag] = useState('');
  const [formError, setFormError] = useState('');

  // Edit state
  const [editingPriorityId, setEditingPriorityId] = useState<string | null>(null);
  const [editPriorityName, setEditPriorityName] = useState('');
  const [editPriorityTag, setEditPriorityTag] = useState('');
  const [editError, setEditError] = useState('');

  //useffect - perform side side effects from a functional component, runs after render, can run only once or when dependencies change
  //fetch initial data when component mounts, [] run once after mount
  useEffect(() => {
    initialize();
  }, [initialize]);

  // ── Create ──────────────────────────────────────────────────
  const handleCreatePriority = async () => {
    setFormError('');
    if (!newPriorityName.trim()) {
      setFormError('Priority name is required.');
      return;
    }

    const result = await createPriority({
      id: crypto.randomUUID(),
      priorityName: newPriorityName.trim(),
      prioritySort: priorities.length,
      tag: newPriorityTag.trim() || undefined,
    });

    if (result) {
      setNewPriorityName('');
      setNewPriorityTag('');
      setShowForm(false);
      toast.show('Priority created!', 'success');
    } else {
      setFormError(error ?? 'Failed to create priority.');
    }
  };

  // ── Edit ────────────────────────────────────────────────────
  const startEdit = (prio: { id: string; priorityName: string; tag?: string }) => {
    setEditingPriorityId(prio.id);
    setEditPriorityName(prio.priorityName);
    setEditPriorityTag(prio.tag ?? '');
    setEditError('');
  };

  const cancelEdit = () => {
    setEditingPriorityId(null);
    setEditPriorityName('');
    setEditPriorityTag('');
    setEditError('');
  };

  const saveEdit = async () => {
    setEditError('');
    if (!editingPriorityId || !editPriorityName.trim()) {
      setEditError('Priority name is required.');
      return;
    }

    const existing = priorities.find(p => p.id === editingPriorityId);
    if (!existing) return;

    try {
      await updatePriority(editingPriorityId, {
        priorityName: editPriorityName.trim(),
        prioritySort: existing.prioritySort,
        tag: editPriorityTag.trim() || undefined,
      });
      cancelEdit();
      toast.show('Priority updated!', 'success');
    } catch (e) {
      setEditError(e instanceof Error ? e.message : 'Failed to update priority.');
    }
  };

  // ── Delete ──────────────────────────────────────────────────
  const handleDeletePriority = async (id: string) => {
    const confirmed = await confirm({
      title: 'Delete Priority',
      message: 'Are you sure you want to delete this priority? Tasks using it may be affected.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!confirmed) return;

    const ok = await deletePriority(id);
    if (ok) {
      toast.show('Priority deleted.', 'success');
    } else {
      toast.show(error ?? 'Failed to delete priority.', 'error');
    }
  };

  return (
    <div className="priorities-view">
      <header className="view-header">
        <h1>⚡ Priorities</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-secondary">
          {showForm ? '✕ Cancel' : '+ New Priority'}
        </button>
      </header>

      {/* New Priority Form */}
      {showForm && (
        <div className="priority-form card">
          <h3 className="form-title">✨ New Priority</h3>
          <form onSubmit={(e) => { e.preventDefault(); handleCreatePriority(); }}>
            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="newPriorityName">Priority Name *</label>
                <input
                  id="newPriorityName"
                  type="text"
                  value={newPriorityName}
                  onChange={(e) => setNewPriorityName(e.target.value)}
                  placeholder="e.g. High, Medium, Low…"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="newPriorityTag">Tag (optional)</label>
                <input
                  id="newPriorityTag"
                  type="text"
                  value={newPriorityTag}
                  onChange={(e) => setNewPriorityTag(e.target.value)}
                  placeholder="e.g. critical, normal…"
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
                Add Priority
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loading */}
      {loading && !editingPriorityId && (
        <div className="loading">
          <span className="empty-icon">⏳</span>
          <p>Loading priorities…</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && !editingPriorityId && (
        <div className="error-state">
          ⚠️ {error}
        </div>
      )}

      {/* Priority list */}
      {!loading && !error && (
        <div className="priority-list">
          {priorities.length === 0 ? (
            <div className="empty">
              <span className="empty-icon">⚡</span>
              <p>No priorities yet. Create your first one!</p>
            </div>
          ) : (
            <div className="priority-grid">
              {priorities.map((prio, index) => (
                <div key={prio.id} className="priority-card card">
                  {/* Edit mode */}
                  {editingPriorityId === prio.id ? (
                    <div className="priority-edit-form">
                      <div className="form-row-2">
                        <div className="form-group">
                          <label>Priority Name *</label>
                          <input
                            type="text"
                            value={editPriorityName}
                            onChange={(e) => setEditPriorityName(e.target.value)}
                            placeholder="Priority name"
                          />
                        </div>
                        <div className="form-group">
                          <label>Tag</label>
                          <input
                            type="text"
                            value={editPriorityTag}
                            onChange={(e) => setEditPriorityTag(e.target.value)}
                            placeholder="Tag (optional)"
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
                        <button onClick={saveEdit} disabled={loading} className="btn-primary">
                          {loading && <span className="spinner"></span>}
                          💾 Save
                        </button>
                        <button onClick={cancelEdit} className="btn-secondary">✕ Cancel</button>
                      </div>
                    </div>
                  ) : (
                    /* View mode */
                    <>
                      <div className="priority-card-body">
                        <div
                          className="priority-color-dot"
                          style={{ background: getPriorityColor(index) }}
                        ></div>
                        <div className="priority-info">
                          <h3 className="priority-name">{prio.priorityName}</h3>
                          <div className="priority-meta">
                            {prio.tag && <span className="priority-tag">{prio.tag}</span>}
                            <span className="priority-sort">Sort: {prio.prioritySort}</span>
                          </div>
                        </div>
                      </div>
                      <div className="priority-actions">
                        <button onClick={() => startEdit(prio)} className="btn-edit">✏️ Edit</button>
                        <button onClick={() => handleDeletePriority(prio.id)} className="btn-danger">🗑️</button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
