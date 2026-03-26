'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context';

export default function Header() {
  const router = useRouter();
  const { isAuthenticated, firstName, lastName, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <nav className="app-nav">
      <div className="nav-brand">
        <div className="nav-brand-icon">📋</div>
        <span>TodoApp</span>
      </div>
      <div className="nav-links">
        <Link href="/">
          <span className="nav-icon">🏠</span> Home
        </Link>
        <Link href="/tasks">
          <span className="nav-icon">✓</span> Tasks
        </Link>
        <Link href="/categories">
          <span className="nav-icon">📁</span> Categories
        </Link>
        <Link href="/priorities">
          <span className="nav-icon">⚡</span> Priorities
        </Link>
      </div>
      <div className="nav-user-info">
        {firstName && (
          <span className="user-name">👤 {firstName} {lastName}</span>
        )}
        <button onClick={handleLogout} className="logout-btn">
          <span>🚪</span> Logout
        </button>
      </div>
    </nav>
  );
}
