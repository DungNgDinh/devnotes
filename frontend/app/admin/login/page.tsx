'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_ENDPOINTS } from '@/src/config/api';
import { getTokenRole } from '@/src/lib/auth';
import '../admin.css';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch(API_ENDPOINTS.AUTH.LOGIN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: username, password })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');

      if (getTokenRole(data.token) !== 'admin') {
        throw new Error('This account does not have access to the admin dashboard');
      }

      localStorage.setItem('token', data.token);
      router.push('/admin/dashboard');
    } catch (err: any) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div id="admin-root" style={{ display: 'block' }}>
      <div
        style={{
          minHeight: '100vh',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bc-pine)',
          fontFamily: 'var(--font-body)',
          padding: 24,
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 400,
            background: 'var(--bg-elevated)',
            borderRadius: 'var(--r-4)',
            padding: '40px 36px',
            boxShadow: '0 24px 64px -24px rgba(20,30,26,0.4)',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 28, color: 'var(--bc-pine)', letterSpacing: '0.01em' }}>
              devnotes<span style={{ color: 'var(--bc-terracotta)' }}>.</span>
            </span>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label className="label" style={{ color: 'var(--fg-muted)' }}>Username</label>
              <input
                type="text"
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--r-3)',
                  padding: '11px 14px',
                  fontSize: 14,
                  color: 'var(--fg)',
                  background: 'var(--bg)',
                  width: '100%',
                  boxSizing: 'border-box',
                  fontFamily: 'var(--font-body)',
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label className="label" style={{ color: 'var(--fg-muted)' }}>Password</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  type={passwordVisible ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--r-3)',
                    padding: '11px 44px 11px 14px',
                    fontSize: 14,
                    color: 'var(--fg)',
                    background: 'var(--bg)',
                    width: '100%',
                    boxSizing: 'border-box',
                    fontFamily: 'var(--font-body)',
                  }}
                />
                <div
                  onClick={() => setPasswordVisible(v => !v)}
                  style={{
                    position: 'absolute',
                    right: 10,
                    width: 26,
                    height: 26,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--fg-muted)',
                    cursor: 'pointer',
                  }}
                >
                  {passwordVisible ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--fg-muted)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={() => setRemember(r => !r)}
                  style={{ width: 15, height: 15, accentColor: 'var(--bc-pine)', cursor: 'pointer' }}
                />
                <span className="small">Remember me</span>
              </label>
              <a href="#" style={{ fontSize: 13, color: 'var(--bc-pine)', textDecoration: 'none' }}>Forgot password?</a>
            </div>

            {error && (
              <div style={{ background: 'var(--bc-petal)', color: 'var(--bc-terracotta)', borderRadius: 'var(--r-3)', padding: '10px 14px', fontSize: 13 }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              style={{
                background: 'var(--action-primary-bg)',
                color: 'var(--action-primary-fg)',
                border: 'none',
                borderRadius: 'var(--r-4)',
                padding: '12px 20px',
                fontSize: 14,
                fontWeight: 500,
                cursor: 'pointer',
                marginTop: 4,
                opacity: submitting ? 0.7 : 1,
                fontFamily: 'var(--font-body)',
              }}
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
