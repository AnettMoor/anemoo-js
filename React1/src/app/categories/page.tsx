'use client';

import { useState, useEffect } from 'react';
import { useTasks } from '@/context';
import { useToast } from '@/components/Toast';
import { useConfirm } from '@/components/ConfirmDialog';
import type { TodoCategoryEdit } from '@/types';
import '@/app/categories.css';

export default function CategoriesPage() {
  const { categories, tasks, loading, error, initialize, createCategory, updateCategory, deleteCategory } = useTasks();
  const toast = useToast();
  const confirm = useConfirm();

  // New category form
  const [showForm, setShowForm] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryTag, setNewCategoryTag] = useState('');
  const [formError, setFormError] = useState('');

  // Edit state
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editCategoryName, setEditCategoryName] = useState('');
  const [editCategoryTag, setEditCategoryTag] = useState('');
  const [editError, setEditError] = useState('');

  useEffect(() => {
    initialize();
  }, [initialize]);

  // ── Create ──────────────────────────────────────────────────
  const handleCreateCategory = async () => {
    setFormError('');
    if (!newCategoryName.trim()) {
      setFormError('Category name is required.');
      return;
    }

    const result = await createCategory({
      id: crypto.randomUUID(),
      categoryName: newCategoryName.trim(),
      categorySort: categories.length,
      tag: newCategoryTag.trim() || undefined,
    });

    if (result) {
      setNewCategoryName('');
      setNewCategoryTag('');
      setShowForm(false);
      toast.show('Category created!', 'success');
    } else {
      setFormError(error ?? 'Failed to create category.');
    }
  };

  // ── Edit ────────────────────────────────────────────────────
  const startEdit = (cat: { id: string; categoryName: string; tag?: string }) => {
    setEditingCategoryId(cat.id);
    setEditCategoryName(cat.categoryName);
    setEditCategoryTag(cat.tag ?? '');
    setEditError('');
  };

  const cancelEdit = () => {
    setEditingCategoryId(null);
    setEditCategoryName('');
    setEditCategoryTag('');
    setEditError('');
  };

  const saveEdit = async () => {
    setEditError('');
    if (!editingCategoryId || !editCategoryName.trim()) {
      setEditError('Category name is required.');
      return;
    }

    const existing = categories.find(c => c.id === editingCategoryId);
    if (!existing) return;

    const updated: TodoCategoryEdit = {
      id: editingCategoryId,
      categoryName: editCategoryName.trim(),
      categorySort: existing.categorySort,
      tag: editCategoryTag.trim() || undefined,
      syncDt: new Date().toISOString(),
    };

    const result = await updateCategory(editingCategoryId, updated);
    if (result) {
      cancelEdit();
      toast.show('Category updated!', 'success');
    } else {
      setEditError(error ?? 'Failed to update category.');
    }
  };

  // ── Delete ──────────────────────────────────────────────────
  const handleDeleteCategory = async (id: string) => {
    const confirmed = await confirm({
      title: 'Delete Category',
      message: 'Are you sure you want to delete this category? Tasks in this category may be affected.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!confirmed) return;

    const ok = await deleteCategory(id);
    if (ok) {
      toast.show('Category deleted.', 'success');
    } else {
      toast.show(error ?? 'Failed to delete category.', 'error');
    }
  };

  // ── Helpers ─────────────────────────────────────────────────
  const getTaskCount = (categoryId: string): number => {
    return tasks.filter(t => t.todoCategoryId === categoryId).length;
  };

  return (
    <div className="categories-view">
      <header className="view-header">
        <h1>📁 Categories</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-secondary">
          {showForm ? '✕ Cancel' : '+ New Category'}
        </button>
      </header>

      {/* New Category Form */}
      {showForm && (
        <div className="category-form card">
          <h3 className="form-title">✨ New Category</h3>
          <form onSubmit={(e) => { e.preventDefault(); handleCreateCategory(); }}>
            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="newCategoryName">Category Name *</label>
                <input
                  id="newCategoryName"
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g. Work, Personal…"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="newCategoryTag">Tag (optional)</label>
                <input
                  id="newCategoryTag"
                  type="text"
                  value={newCategoryTag}
                  onChange={(e) => setNewCategoryTag(e.target.value)}
                  placeholder="e.g. urgent, home…"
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
                Add Category
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loading */}
      {loading && !editingCategoryId && (
        <div className="loading">
          <span className="empty-icon">⏳</span>
          <p>Loading categories…</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && !editingCategoryId && (
        <div className="error-state">
          ⚠️ {error}
        </div>
      )}

      {/* Category list */}
      {!loading && !error && (
        <div className="category-list">
          {categories.length === 0 ? (
            <div className="empty">
              <span className="empty-icon">📁</span>
              <p>No categories yet. Create your first one!</p>
            </div>
          ) : (
            <div className="category-grid">
              {categories.map(cat => (
                <div key={cat.id} className="category-card card">
                  {/* Edit mode */}
                  {editingCategoryId === cat.id ? (
                    <div className="category-edit-form">
                      <div className="form-row-2">
                        <div className="form-group">
                          <label>Category Name *</label>
                          <input
                            type="text"
                            value={editCategoryName}
                            onChange={(e) => setEditCategoryName(e.target.value)}
                            placeholder="Category name"
                          />
                        </div>
                        <div className="form-group">
                          <label>Tag</label>
                          <input
                            type="text"
                            value={editCategoryTag}
                            onChange={(e) => setEditCategoryTag(e.target.value)}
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
                      <div className="category-card-body">
                        <div className="category-icon">📁</div>
                        <div className="category-info">
                          <h3 className="category-name">{cat.categoryName}</h3>
                          <div className="category-meta">
                            {cat.tag && <span className="category-tag">{cat.tag}</span>}
                            <span className="task-count">
                              {getTaskCount(cat.id)} task{getTaskCount(cat.id) !== 1 ? 's' : ''}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="category-actions">
                        <button onClick={() => startEdit(cat)} className="btn-edit">✏️ Edit</button>
                        <button onClick={() => handleDeleteCategory(cat.id)} className="btn-danger">🗑️</button>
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
