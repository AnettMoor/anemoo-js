'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context';
import '@/app/home.css';

export default function HomePage() {
  const { isAuthenticated, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Restore session on mount
    // This is handled by the AuthProvider on mount
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (isAuthenticated) {
    return (
      <div className="home">
        <nav className="home-nav">
          <Link href="/tasks" className="nav-card">
            <span className="nav-card-icon">✓</span>
            <h3>Tasks</h3>
            <p>Manage your todo tasks</p>
          </Link>
          
          <Link href="/categories" className="nav-card">
            <span className="nav-card-icon">📁</span>
            <h3>Categories</h3>
            <p>Organize tasks by category</p>
          </Link>
          
          <Link href="/priorities" className="nav-card">
            <span className="nav-card-icon">⚡</span>
            <h3>Priorities</h3>
            <p>Set task priorities</p>
          </Link>
        </nav>
        
        <button onClick={handleLogout} className="logout-btn">Sign Out</button>
      </div>
    );
  }

  return (
    <div className="auth-welcome">
      <h1>Welcome to Todo App</h1>
      <p>Organize your life, one task at a time</p>
      
      <div className="auth-features">
        <div className="auth-feature">
          <span className="auth-feature-icon">✓</span>
          <span>Track Tasks</span>
        </div>
        <div className="auth-feature">
          <span className="auth-feature-icon">📁</span>
          <span>Categories</span>
        </div>
        <div className="auth-feature">
          <span className="auth-feature-icon">⚡</span>
          <span>Priorities</span>
        </div>
      </div>
      
      <div className="auth-links">
        <Link href="/login" className="btn-primary">Login</Link>
        <Link href="/register" className="btn-secondary">Register</Link>
      </div>
    </div>
  );
}
