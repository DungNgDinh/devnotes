'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { API_ENDPOINTS } from '@/src/config/api';

export default function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const [password1, setPassword1] = useState('');
  const [password2, setPassword2] = useState('');
  const [pw1Visible, setPw1Visible] = useState(false);
  const [pw2Visible, setPw2Visible] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!password1.trim() || !password2.trim()) {
      setError('Please fill in both fields.');
      return;
    }
    if (password1 !== password2) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password1 }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Something went wrong');

      setDone(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <Link href="/" className="auth-logo">
          devnotes<span className="auth-logo__accent">.</span>
        </Link>

        {done ? (
          <div className="auth-success">
            <h2 className="auth-success__title">Password updated</h2>
            <p className="auth-success__text">Your password has been reset. You can now log in with your new password.</p>
            <Link href="/login" className="auth-submit auth-submit--link">Go to log in</Link>
          </div>
        ) : (
          <>
            <p className="auth-intro">Choose a new password for your account.</p>
            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-field">
                <label className="auth-field__label">New password</label>
                <div className="auth-password-wrap">
                  <input
                    type={pw1Visible ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password1}
                    onChange={e => { setPassword1(e.target.value); setError(''); }}
                    className="auth-input auth-input--password"
                  />
                  <button
                    type="button"
                    aria-label={pw1Visible ? 'Hide password' : 'Show password'}
                    onClick={() => setPw1Visible(v => !v)}
                    className="auth-eye-btn"
                  >
                    {pw1Visible ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="auth-field">
                <label className="auth-field__label">Confirm new password</label>
                <div className="auth-password-wrap">
                  <input
                    type={pw2Visible ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password2}
                    onChange={e => { setPassword2(e.target.value); setError(''); }}
                    className="auth-input auth-input--password"
                  />
                  <button
                    type="button"
                    aria-label={pw2Visible ? 'Hide password' : 'Show password'}
                    onClick={() => setPw2Visible(v => !v)}
                    className="auth-eye-btn"
                  >
                    {pw2Visible ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                    )}
                  </button>
                </div>
              </div>

              {error && <div className="auth-error">{error}</div>}

              <button type="submit" disabled={submitting} className="auth-submit">
                {submitting ? 'Saving…' : 'Reset password'}
              </button>
            </form>
          </>
        )}

        <div className="auth-signup-row">
          <Link href="/login" className="auth-link">← Back to log in</Link>
        </div>
      </div>
    </main>
  );
}
