'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { API_ENDPOINTS } from '@/src/config/api';
import { useAuthToken } from '@/src/lib/useAuthToken';

type Comment = {
  _id: string;
  content: string;
  status: 'pending' | 'approved' | 'spam';
  createdAt: string;
  postId: { _id: string; title: string; slug: string } | null;
};

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const { isLoggedIn } = useAuthToken();
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileSubmitting, setProfileSubmitting] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPwVisible, setCurrentPwVisible] = useState(false);
  const [newPwVisible, setNewPwVisible] = useState(false);
  const [confirmPwVisible, setConfirmPwVisible] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  const [comments, setComments] = useState<Comment[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
      return;
    }

    (async () => {
      try {
        const meRes = await fetch(API_ENDPOINTS.AUTH.ME, { headers: { Authorization: `Bearer ${token}` } });
        if (!meRes.ok) {
          router.replace('/login');
          return;
        }
        const meData = await meRes.json();
        setUsername(meData.user.username);
        setEmail(meData.user.email);

        const commentsRes = await fetch(API_ENDPOINTS.AUTH.ME_COMMENTS, { headers: { Authorization: `Bearer ${token}` } });
        if (commentsRes.ok) {
          const commentsData = await commentsRes.json();
          setComments(commentsData.comments);
        }
      } finally {
        setCheckingAuth(false);
      }
    })();
  }, [router]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileError('');
    setProfileSaved(false);
    setProfileSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(API_ENDPOINTS.AUTH.ME, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ username, email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Something went wrong');

      setUsername(data.user.username);
      setEmail(data.user.email);
      setProfileSaved(true);
    } catch (err: any) {
      setProfileError(err.message);
    } finally {
      setProfileSubmitting(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError('');
    setPasswordSaved(false);

    if (!currentPassword.trim() || !newPassword.trim()) {
      setPasswordError('Please fill in all fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setPasswordSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(API_ENDPOINTS.AUTH.ME_PASSWORD, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ oldPassword: currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Something went wrong');

      setPasswordSaved(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPasswordError(err.message);
    } finally {
      setPasswordSubmitting(false);
    }
  }

  if (checkingAuth || !isLoggedIn) {
    return null;
  }

  return (
    <main className="profile-main">
      <p className="profile-eyebrow">Account</p>
      <h1 className="profile-h1">Your profile</h1>

      <section>
        <h2 className="profile-h2">Profile info</h2>
        <form onSubmit={saveProfile} className="auth-form">
          <div className="profile-field-row">
            <div className="auth-field">
              <label className="auth-field__label">Username</label>
              <input
                type="text"
                value={username}
                onChange={e => { setUsername(e.target.value); setProfileSaved(false); }}
                className="auth-input"
              />
            </div>
            <div className="auth-field">
              <label className="auth-field__label">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setProfileSaved(false); }}
                className="auth-input"
              />
            </div>
          </div>

          {profileError && <div className="auth-error">{profileError}</div>}
          {profileSaved && <div className="profile-success">Profile updated.</div>}

          <button type="submit" disabled={profileSubmitting} className="auth-submit profile-save-btn">
            {profileSubmitting ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </section>

      <div className="profile-divider" />

      <section>
        <h2 className="profile-h2">Change password</h2>
        <form onSubmit={savePassword} className="auth-form">
          <div className="auth-field">
            <label className="auth-field__label">Current password</label>
            <div className="auth-password-wrap">
              <input
                type={currentPwVisible ? 'text' : 'password'}
                value={currentPassword}
                onChange={e => { setCurrentPassword(e.target.value); setPasswordError(''); setPasswordSaved(false); }}
                className="auth-input auth-input--password"
              />
              <button type="button" aria-label="Toggle current password visibility" onClick={() => setCurrentPwVisible(v => !v)} className="auth-eye-btn">
                <EyeIcon visible={currentPwVisible} />
              </button>
            </div>
          </div>

          <div className="profile-field-row">
            <div className="auth-field">
              <label className="auth-field__label">New password</label>
              <div className="auth-password-wrap">
                <input
                  type={newPwVisible ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => { setNewPassword(e.target.value); setPasswordError(''); setPasswordSaved(false); }}
                  className="auth-input auth-input--password"
                />
                <button type="button" aria-label="Toggle new password visibility" onClick={() => setNewPwVisible(v => !v)} className="auth-eye-btn">
                  <EyeIcon visible={newPwVisible} />
                </button>
              </div>
            </div>
            <div className="auth-field">
              <label className="auth-field__label">Confirm new password</label>
              <div className="auth-password-wrap">
                <input
                  type={confirmPwVisible ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={e => { setConfirmPassword(e.target.value); setPasswordError(''); setPasswordSaved(false); }}
                  className="auth-input auth-input--password"
                />
                <button type="button" aria-label="Toggle confirm password visibility" onClick={() => setConfirmPwVisible(v => !v)} className="auth-eye-btn">
                  <EyeIcon visible={confirmPwVisible} />
                </button>
              </div>
            </div>
          </div>

          {passwordError && <div className="auth-error">{passwordError}</div>}
          {passwordSaved && <div className="profile-success">Password updated.</div>}

          <button type="submit" disabled={passwordSubmitting} className="auth-submit profile-save-btn">
            {passwordSubmitting ? 'Saving…' : 'Update password'}
          </button>
        </form>
      </section>

      <div className="profile-divider" />

      <section>
        <h2 className="profile-h2">Your comments</h2>
        {comments.length > 0 ? (
          <div className="profile-comment-list">
            {comments.map(c => (
              <Link key={c._id} href={c.postId ? `/blog/${c.postId.slug}` : '#'} className="profile-comment-item">
                <span className="profile-comment-post">
                  {c.postId ? c.postId.title : 'Post removed'}
                  {c.status !== 'approved' && <span className="profile-comment-status">{c.status}</span>}
                </span>
                <p className="profile-comment-body">{c.content}</p>
                <span className="profile-comment-date">{new Date(c.createdAt).toLocaleDateString()}</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="profile-empty">No comments yet. Browse posts and join the conversation.</p>
        )}
      </section>
    </main>
  );
}
