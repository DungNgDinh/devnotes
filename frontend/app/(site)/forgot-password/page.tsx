'use client';

import { useState } from 'react';
import Link from 'next/link';
import { API_ENDPOINTS } from '@/src/config/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Something went wrong');
      }

      setSent(true);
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

        {sent ? (
          <div className="auth-success">
            <h2 className="auth-success__title">Check your email</h2>
            <p className="auth-success__text">
              If an account exists for <strong>{email}</strong>, we&apos;ve sent a link to reset your password.
            </p>
          </div>
        ) : (
          <>
            <p className="auth-intro">Enter the email tied to your account and we&apos;ll send you a reset link.</p>
            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-field">
                <label className="auth-field__label">Email</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(''); }}
                  className="auth-input"
                />
              </div>

              {error && <div className="auth-error">{error}</div>}

              <button type="submit" disabled={submitting} className="auth-submit">
                {submitting ? 'Sending…' : 'Send reset link'}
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
