'use client';

import { useState, useEffect } from 'react';
import { useTasks } from '@/context';
import type { TodoCategoryCreate, TodoCategoryEdit } from '@/types';
import '@/app/categories.css';

export default function CategoriesPage() {
  const { categories, tasks, loading, error, fetchCategories, fetchTasks, createCategory, updateCategory, deleteCategory } = useTasks();

  const [newCategoryName, setNewCategoryName] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    Promise.all([
      fetchCategories(),
      fetchTasks(),
    ]);
  }, [fetchCategories, fetchTasks]);

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    
    const category: TodoCategoryCreate = {
      categoryName: newCategoryName.trim(),
      categorySort: categories.length,
    };
    
    const result = await createCategory(category);
    if (result) {
      setNewCategoryName('');
      setShowForm(false);
    }
  };

  const startEdit = (category: { id: string; categoryName: string }) => {
    setEditingCategoryId(category.id);
    setEditName(category.categoryName);
  };

  const saveEdit = async () => {
    if (!editingCategoryId || !editName.trim()) return;
    
    const category = categories.find(c => c.id === editingCategoryId);
    if (!category) return;
    
    const updated: TodoCategoryEdit = {
      id: editingCategoryId,
      categoryName: editName.trim(),
      categorySort: category.categorySort,
      syncDt: category.syncDt,
    };
    
    await updateCategory(editingCategoryId, updated);
    cancelEdit();
  };

  const cancelEdit = () => {
    setEditingCategoryId(null);
    setEditName('');
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category?')) {
      return;
    }
    
    const relatedTasks = tasks.filter(t => t.todoCategoryId === id);
    if (relatedTasks.length > 0) {
      alert(`Cannot delete this category because it has ${relatedTasks.length} task(s) associated with it. Please delete or reassign the tasks first.`);
      return;
    }
    
    const result = await deleteCategory(id);
    if (!result) {
      alert('Failed to delete category. ' + (error || 'Please try again.'));
    }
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
        <div className="category-form">
          <form onSubmit={(e) => { e.preventDefault(); handleCreateCategory(); }}>
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Enter category name..."
              required
            />
            <button type="submit" disabled={loading} className="btn-primary">
              Add Category
            </button>
          </form>
        </div>
      )}
      
      {/* Loading State */}
      {loading && (
        <div className="loading">
          <span className="empty-icon">⏳</span>
          <p>Loading categories...</p>
        </div>
      )}
      
      {/* Category List */}
      <div className="category-list">
        {categories.length === 0 ? (
          <div className="empty">
            <span className="empty-icon">📂</span>
            <p>No categories yet. Create your first category!</p>
          </div>
        ) : (
          <ul>
            {categories.map(category => (
              <li key={category.id}>
                {/* Edit Mode */}
                {editingCategoryId === category.id ? (
                  <div className="edit-mode">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit();
                        if (e.key === 'Escape') cancelEdit();
                      }}
                    />
                    <button onClick={saveEdit} className="btn-primary">Save</button>
                    <button onClick={cancelEdit} className="btn-secondary">Cancel</button>
                  </div>
                ) : (
                  /* View Mode */
                  <>
                    <div className="category-content">
                      <span className="category-icon">📁</span>
                      <span className="category-name">{category.categoryName}</span>
                      <span className="category-meta">
                        {category.tag && <span className="tag">{category.tag}</span>}
                        Sort: {category.categorySort}
                      </span>
                    </div>
                    
                    <div className="category-actions">
                      <button onClick={() => startEdit(category)} className="btn-edit">✏️ Edit</button>
                      <button onClick={() => handleDeleteCategory(category.id)} className="btn-danger">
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
    </div>
  );
}
