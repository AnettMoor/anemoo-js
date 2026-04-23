'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, translateErrorMessage } from '@/context';
import '@/app/register.css';

export default function RegisterPage() {
  const router = useRouter();
  const { register, loading, error: authError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [success, setSuccess] = useState(false);
  const [validationError, setValidationError] = useState('');

  const errorMessage = translateErrorMessage(authError);

  // Password strength: 0–4
  const passwordStrength = useMemo(() => {
    const p = password;
    if (!p) return 0;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  }, [password]);

  const strengthLabel = useMemo(() => {
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    return labels[passwordStrength] ?? '';
  }, [passwordStrength]);

  const strengthClass = useMemo(() => {
    const classes = ['', 'strength--weak', 'strength--fair', 'strength--good', 'strength--strong'];
    return classes[passwordStrength] ?? '';
  }, [passwordStrength]);

  const validateForm = (): boolean => {
    setValidationError('');
    if (!firstName.trim()) {
      setValidationError('First name is required.');
      return false;
    }
    if (!lastName.trim()) {
      setValidationError('Last name is required.');
      return false;
    }
    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters.');
      return false;
    }
    if (password !== confirmPassword) {
      setValidationError('Passwords do not match.');
      return false;
    }
    return true;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    const result = await register({
      email,
      password,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    });
    
    if (result) {
      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    }
  };

  const isDisabled = loading || success;

  return (
    <div className="register-view">
      <div className="register-card">
        <div className="register-header">
          <span className="register-header-icon">✨</span>
          <h1>Create Account</h1>
          <p className="subtitle">Join us and start organizing your tasks</p>
        </div>
        
        <form onSubmit={handleRegister} noValidate>
          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="firstName">First Name</label>
              <input
                id="firstName"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                placeholder="First name"
                disabled={isDisabled}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="lastName">Last Name</label>
              <input
                id="lastName"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                placeholder="Last name"
                disabled={isDisabled}
              />
            </div>
          </div>
          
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
              disabled={isDisabled}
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
              placeholder="Create a password"
              autoComplete="new-password"
              disabled={isDisabled}
            />
            {/* Password strength bar */}
            {password && (
              <div className="strength-bar-wrap">
                <div className="strength-bar">
                  <div
                    className={`strength-fill ${strengthClass}`}
                    style={{ width: `${(passwordStrength / 4) * 100}%` }}
                  ></div>
                </div>
                <span className={`strength-label ${strengthClass}`}>{strengthLabel}</span>
              </div>
            )}
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="Confirm your password"
              autoComplete="new-password"
              disabled={isDisabled}
            />
          </div>
          
          {validationError && (
            <div className="error-banner" role="alert">
              <span className="error-icon">⚠️</span>
              <span>{validationError}</span>
            </div>
          )}
          
          {!validationError && errorMessage && (
            <div className="error-banner" role="alert">
              <span className="error-icon">⚠️</span>
              <span>{errorMessage}</span>
            </div>
          )}
          
          {success && (
            <div className="success-banner">
              ✓ Account created! Redirecting to login…
            </div>
          )}
          
          <button type="submit" disabled={isDisabled} className="btn-primary btn-full">
            {loading ? (
              <>
                <span className="spinner"></span>
                <span>Creating account…</span>
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>
        
        <p className="auth-link">
          Already have an account?{' '}
          <a href="/login">Sign in</a>
        </p>
      </div>
    </div>
  );
}
