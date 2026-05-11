'use client';

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context';
import { useTasks } from '@/context';
import '@/app/home.css';

export default function HomePage() {
  const { isAuthenticated, firstName } = useAuth();
  const { tasks, categories, completedTasks, pendingTasks, initialize } = useTasks();

  //Runs once when the component mounts and again if `isAuthenticated` changes.
  //This fetches tasks/categories/priorities from the API.
  useEffect(() => {
    if (isAuthenticated) {
      initialize();
    }
  }, [isAuthenticated, initialize]);

  const totalTasks = tasks.length;
  const totalCompleted = completedTasks.length;
  const totalPending = pendingTasks.length;
  const totalCategories = categories.length;

  const completionPercent = useMemo(() => {
    if (totalTasks === 0) return 0;
    return Math.round((totalCompleted / totalTasks) * 100);
  }, [totalTasks, totalCompleted]);

  if (isAuthenticated) {
    return (
      <div className="home">
        <div className="dashboard">
          <div className="dashboard-header">
            <div>
              <h1>Welcome back, {firstName}! 👋</h1>
              <p className="dashboard-subtitle">Here&apos;s an overview of your tasks</p>
            </div>
          </div>

          {/* Stats grid */}
          <div className="stats-grid">
            <div className="stat-card stat-card--total">
              <div className="stat-icon">📋</div>
              <div className="stat-body">
                <div className="stat-value">{totalTasks}</div>
                <div className="stat-label">Total Tasks</div>
              </div>
            </div>
            <div className="stat-card stat-card--pending">
              <div className="stat-icon">⏳</div>
              <div className="stat-body">
                <div className="stat-value">{totalPending}</div>
                <div className="stat-label">Pending</div>
              </div>
            </div>
            <div className="stat-card stat-card--done">
              <div className="stat-icon">✅</div>
              <div className="stat-body">
                <div className="stat-value">{totalCompleted}</div>
                <div className="stat-label">Completed</div>
              </div>
            </div>
            <div className="stat-card stat-card--categories">
              <div className="stat-icon">📁</div>
              <div className="stat-body">
                <div className="stat-value">{totalCategories}</div>
                <div className="stat-label">Categories</div>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          {totalTasks > 0 && (
            <div className="progress-section">
              <div className="progress-header">
                <span>Overall Progress</span>
                <span className="progress-pct">{completionPercent}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${completionPercent}%` }}></div>
              </div>
            </div>
          )}

          {/* Quick navigation cards */}
          <div className="quick-nav">
            <h2>Quick Access</h2>
            <div className="nav-cards">
              <Link href="/tasks" className="nav-card">
                <span className="nav-card-icon">✓</span>
                <div className="nav-card-body">
                  <h3>Tasks</h3>
                  <p>Manage your todo tasks</p>
                </div>
                <span className="nav-card-arrow">→</span>
              </Link>

              <Link href="/categories" className="nav-card">
                <span className="nav-card-icon">📁</span>
                <div className="nav-card-body">
                  <h3>Categories</h3>
                  <p>Organize tasks by category</p>
                </div>
                <span className="nav-card-arrow">→</span>
              </Link>

              <Link href="/priorities" className="nav-card">
                <span className="nav-card-icon">⚡</span>
                <div className="nav-card-body">
                  <h3>Priorities</h3>
                  <p>Set task priorities</p>
                </div>
                <span className="nav-card-arrow">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="home">
      <div className="landing">
        <div className="landing-card">
          <div className="landing-icon">📋</div>
          <h1>Welcome to TodoApp</h1>
          <p>Organize your life, one task at a time</p>

          <div className="landing-features">
            <div className="landing-feature">
              <span>✓</span>
              <span>Track Tasks</span>
            </div>
            <div className="landing-feature">
              <span>📁</span>
              <span>Categories</span>
            </div>
            <div className="landing-feature">
              <span>⚡</span>
              <span>Priorities</span>
            </div>
          </div>

          <div className="landing-actions">
            <Link href="/login" className="btn-primary">Sign In</Link>
            <Link href="/register" className="btn-secondary">Create Account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
