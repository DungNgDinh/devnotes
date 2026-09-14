'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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

type Pagination = { total: number; page: number; limit: number; totalPages: number };

const tableWrapStyle: React.CSSProperties = {
  background: 'var(--bg-elevated)',
  border: '1px solid var(--border)',
  borderRadius: 'var(--r-3)',
  overflow: 'hidden',
};

const tableRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 16,
  padding: '12px 20px',
  borderBottom: '1px solid var(--border)',
};

const iconActionStyle: React.CSSProperties = {
  width: 28,
  height: 28,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 'var(--r-2)',
  border: '1px solid var(--border)',
  cursor: 'pointer',
  color: 'var(--fg-muted)',
};

const iconActionDangerStyle: React.CSSProperties = {
  ...iconActionStyle,
  color: 'var(--bc-terracotta)',
};

const statusBadgeStyle = (active: boolean): React.CSSProperties => ({
  display: 'inline-block',
  padding: '2px 10px',
  borderRadius: 'var(--r-pill)',
  fontSize: 12,
  fontWeight: 500,
  background: active ? 'var(--bc-dew)' : 'var(--bc-petal)',
  color: active ? 'var(--bc-forest)' : 'var(--bc-terracotta)',
});

const roleBadgeStyle = (role: 'admin' | 'reader'): React.CSSProperties => ({
  display: 'inline-block',
  padding: '3px 10px',
  borderRadius: 'var(--r-pill)',
  fontSize: 12,
  fontWeight: 500,
  background: role === 'admin' ? 'var(--bc-pine)' : 'var(--bc-clay)',
  color: 'var(--bc-ivory)',
});

export default function AdminUsers() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setCurrentUserId(getTokenUserId(token));
  }, []);

  useEffect(() => {
    apiFetch(`${API_ENDPOINTS.ADMIN.USERS}?page=${page}`)
      .then(res => res.json())
      .then(data => {
        setUsers(data.users ?? []);
        setPagination(data.pagination ?? null);
      })
      .catch(() => {});
  }, [page]);

  const toggleActive = async (user: User) => {
    try {
      const res = await apiFetch(`${API_ENDPOINTS.ADMIN.USERS}/${user._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      if (res.ok) {
        setUsers(prev => prev.map(u => u._id === user._id ? { ...u, isActive: !user.isActive } : u));
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.message ?? 'Failed to update account status.');
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
  };

  const handleDelete = async (id: string, username: string) => {
    if (!confirm(`Are you sure you want to delete "${username}"?`)) return;

    try {
      const res = await apiFetch(`${API_ENDPOINTS.ADMIN.USERS}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setUsers(prev => prev.filter(u => u._id !== id));
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.message ?? 'Failed to delete, please try again.');
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
  };

  return (
    <div style={{ padding: '32px 64px 16px 64px', width: '100%', boxSizing: 'border-box' }}>
      <div style={{ marginBottom: 16 }}>
        <div className="label" style={{ marginBottom: 2 }}>Content</div>
        <h1>Users</h1>
      </div>

      <div style={tableWrapStyle}>
        <div style={{ ...tableRowStyle, fontSize: 12, fontWeight: 500, color: 'var(--fg-muted)', textTransform: 'uppercase', letterSpacing: '0.03em', padding: '4px 20px' }}>
          <span style={{ flex: '1 1 auto' }}>Username</span>
          <span style={{ width: 130 }}>Role</span>
          <span style={{ width: 110 }}>Status</span>
          <span style={{ width: 120 }}>Joined</span>
          <span style={{ width: 130, textAlign: 'right' }}>Actions</span>
        </div>
        {users.map(user => {
          const isSelf = user._id === currentUserId;
          return (
            <div key={user._id} style={tableRowStyle}>
              <span style={{ flex: '1 1 auto', minWidth: 0, cursor: 'pointer' }} onClick={() => router.push(`/admin/users/${user._id}`)}>
                {user.username}
              </span>
              <span style={{ width: 130 }}>
                <span style={roleBadgeStyle(user.role)}>{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</span>
              </span>
              <span style={{ width: 110 }}>
                <span style={statusBadgeStyle(user.isActive)}>{user.isActive ? 'Active' : 'Locked'}</span>
              </span>
              <span style={{ width: 120 }} className="small">{new Date(user.createdAt).toLocaleDateString('en-US')}</span>
              <div style={{ width: 130, display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                <div style={iconActionStyle} onClick={() => router.push(`/admin/users/${user._id}`)} title="Edit">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z" /></svg>
                </div>
                <div
                  style={{ ...iconActionStyle, opacity: isSelf ? 0.4 : 1, cursor: isSelf ? 'default' : 'pointer' }}
                  onClick={() => !isSelf && toggleActive(user)}
                  title={isSelf ? 'Cannot lock your own account' : user.isActive ? 'Lock account' : 'Unlock account'}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="11" width="18" height="10" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                </div>
                <div
                  style={{ ...iconActionDangerStyle, opacity: isSelf ? 0.4 : 1, cursor: isSelf ? 'default' : 'pointer' }}
                  onClick={() => !isSelf && handleDelete(user._id, user.username)}
                  title={isSelf ? 'Cannot delete your own account' : 'Delete'}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>
                </div>
              </div>
            </div>
          );
        })}
        {users.length === 0 && (
          <div style={{ padding: 24, textAlign: 'center' }} className="small">No users yet.</div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 20px' }}>
            <span className="small">Trang {pagination.page} / {pagination.totalPages}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <div
                style={{ ...iconActionStyle, opacity: page <= 1 ? 0.4 : 1, cursor: page <= 1 ? 'default' : 'pointer' }}
                onClick={() => page > 1 && setPage(p => p - 1)}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
              </div>
              <div
                style={{ ...iconActionStyle, opacity: page >= pagination.totalPages ? 0.4 : 1, cursor: page >= pagination.totalPages ? 'default' : 'pointer' }}
                onClick={() => page < pagination.totalPages && setPage(p => p + 1)}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
