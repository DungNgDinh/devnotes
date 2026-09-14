'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { API_ENDPOINTS } from '@/src/config/api';
import { apiFetch } from '@/src/lib/apiClient';
import { getTokenUserId } from '@/src/lib/auth';

type User = {
  _id: string;
  username: string;
  role: 'admin' | 'reader';
  isActive: boolean;
  createdAt: string;
};

const backLinkStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--fg-muted)', fontSize: 13, cursor: 'pointer',
};

const fieldLabelStyle: React.CSSProperties = { display: 'block', marginBottom: 8 };

const inputStyle: React.CSSProperties = {
  width: '100%', border: '1px solid var(--border)', borderRadius: 'var(--r-3)', padding: '10px 12px',
  fontSize: 13, background: 'var(--bg-elevated)', color: 'var(--fg)', boxSizing: 'border-box',
};

const passwordFieldWrapStyle: React.CSSProperties = { position: 'relative', display: 'flex', alignItems: 'center' };

const passwordInputStyle: React.CSSProperties = { ...inputStyle, padding: '10px 40px 10px 12px' };

const eyeIconStyle: React.CSSProperties = {
  position: 'absolute', right: 10, color: 'var(--fg-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center',
};

const sectionCardStyle: React.CSSProperties = {
  border: '1px solid var(--border)', borderRadius: 'var(--r-3)', padding: 18, background: 'var(--bg-elevated)',
};

const secondaryBtnSmallStyle: React.CSSProperties = {
  border: '1px solid var(--border)', color: 'var(--fg)', borderRadius: 'var(--r-4)', padding: '5px 12px',
  fontSize: 12, fontWeight: 500, cursor: 'pointer',
};

const secondaryBtnStyle: React.CSSProperties = {
  border: '1px solid var(--border)', color: 'var(--fg)', borderRadius: 'var(--r-4)', padding: '10px 20px',
  fontSize: 14, fontWeight: 500, cursor: 'pointer',
};

const primaryBtnStyle: React.CSSProperties = {
  background: 'var(--action-primary-bg)', color: 'var(--action-primary-fg)', borderRadius: 'var(--r-4)',
  padding: '10px 20px', fontSize: 14, fontWeight: 500, cursor: 'pointer',
};

const rolePillStyle = (active: boolean, disabled: boolean): React.CSSProperties => ({
  padding: '5px 14px', borderRadius: 'var(--r-4)', fontSize: 13, cursor: disabled ? 'default' : 'pointer',
  background: active ? 'var(--bc-pine)' : 'transparent',
  color: active ? 'var(--bc-ivory)' : 'var(--fg-muted)',
  border: active ? '1px solid var(--bc-pine)' : '1px solid var(--border)',
  flex: 1, textAlign: 'center', opacity: disabled ? 0.5 : 1,
});

export default function EditUserPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [role, setRole] = useState<'admin' | 'reader'>('reader');
  const [changingPassword, setChangingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setCurrentUserId(getTokenUserId(token));
  }, []);

  useEffect(() => {
    apiFetch(`${API_ENDPOINTS.ADMIN.USERS}/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((data: User) => {
        setUser(data);
        setRole(data.role);
      })
      .catch(() => setNotFound(true));
  }, [id]);

  if (notFound) {
    return (
      <div style={{ padding: '32px 64px' }}>
        <p>User not found.</p>
        <div onClick={() => router.push('/admin/users')} style={{ cursor: 'pointer', color: 'var(--bc-pine)' }}>← Back to Users</div>
      </div>
    );
  }

  if (!user) return null;

  const isSelf = user._id === currentUserId;

  const handleSave = async () => {
    if (changingPassword && newPassword.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }

    const body: { role?: string; password?: string } = {};
    if (role !== user.role) body.role = role;
    if (changingPassword && newPassword) body.password = newPassword;

    if (Object.keys(body).length === 0) {
      router.push('/admin/users');
      return;
    }

    try {
      const res = await apiFetch(`${API_ENDPOINTS.ADMIN.USERS}/${user._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        router.push('/admin/users');
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.message ?? 'Failed to save changes.');
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
  };

  return (
    <div style={{ padding: '32px 64px 16px 64px', maxWidth: 640, boxSizing: 'border-box' }}>
      <div style={backLinkStyle} onClick={() => router.push('/admin/users')}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
        <span>Users</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, margin: '16px 0 24px 0' }}>
        <h1>Edit user</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={secondaryBtnStyle} onClick={() => router.push('/admin/users')}>Cancel</div>
          <div style={primaryBtnStyle} onClick={handleSave}>Save</div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
          <label className="label" style={fieldLabelStyle}>Username</label>
          <input type="text" value={user.username} disabled style={{ ...inputStyle, opacity: 0.7 }} />
        </div>

        <div>
          <label className="label" style={fieldLabelStyle}>Joined</label>
          <input type="text" value={new Date(user.createdAt).toLocaleDateString('en-US')} disabled style={{ ...inputStyle, opacity: 0.7 }} />
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <label className="label" style={{ margin: 0 }}>Password</label>
            {!changingPassword ? (
              <div style={secondaryBtnSmallStyle} onClick={() => setChangingPassword(true)}>Change password</div>
            ) : (
              <div style={secondaryBtnSmallStyle} onClick={() => { setChangingPassword(false); setNewPassword(''); setPasswordVisible(false); }}>Cancel</div>
            )}
          </div>
          {changingPassword && (
            <div style={passwordFieldWrapStyle}>
              <input
                type={passwordVisible ? 'text' : 'password'}
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                style={passwordInputStyle}
              />
              <div style={eyeIconStyle} onClick={() => setPasswordVisible(v => !v)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" /><circle cx="12" cy="12" r="3" /></svg>
              </div>
            </div>
          )}
        </div>

        <div style={sectionCardStyle}>
          <span className="label" style={fieldLabelStyle}>Role</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <div style={rolePillStyle(role === 'admin', isSelf)} onClick={() => !isSelf && setRole('admin')}>Admin</div>
            <div style={rolePillStyle(role === 'reader', isSelf)} onClick={() => !isSelf && setRole('reader')}>Reader</div>
          </div>
          {isSelf && <div className="small" style={{ marginTop: 8, color: 'var(--fg-muted)' }}>Cannot change your own role.</div>}
        </div>
      </div>
    </div>
  );
}
