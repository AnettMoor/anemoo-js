'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth, translateErrorMessage } from '@/context';
import '@/app/login.css';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, loading, error: authError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const redirect = searchParams.get('redirect') || '/';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const success = await login({
      email,
      password,
    });
    
    if (success) {
      router.push(redirect);
    }
  };

  const error = translateErrorMessage(authError);

  return (
    <div className="login-view">
      <div className="login-card">
        <div className="login-header">
          <span className="login-header-icon">🔐</span>
          <h1>Welcome Back</h1>
          <p className="subtitle">Sign in to continue to your tasks</p>
        </div>
        
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              autoComplete="email"
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={loading}
            />
          </div>
          
          {error && (
            <div className="error-banner" role="alert">
              <span className="error-icon">⚠️</span>
              <span>{error}</span>
            </div>
          )}
          
          <button type="submit" disabled={loading} className="btn-primary btn-full">
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
        
        <p className="auth-link">
          Don't have an account?{' '}
          <a href="/register">Create one</a>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="login-view"><div className="login-card">Loading...</div></div>}>
      <LoginForm />
    </Suspense>
  );
}
