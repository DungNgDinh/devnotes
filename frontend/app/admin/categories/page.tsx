'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_ENDPOINTS } from '@/src/config/api';
import { apiFetch } from '@/src/lib/apiClient';

type Category = {
  _id: string;
  name: string;
  slug: string;
  postCount: number;
};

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

export default function AdminCategories() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);

  const loadCategories = () => {
    apiFetch(API_ENDPOINTS.ADMIN.CATEGORIES)
      .then(res => res.json())
      .then(data => setCategories(data ?? []))
      .catch(() => {});
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const res = await apiFetch(`${API_ENDPOINTS.ADMIN.CATEGORIES}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setCategories(prev => prev.filter(c => c._id !== id));
      } else {
        alert('Failed to delete, please try again.');
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
  };

  return (
    <div style={{ padding: '32px 64px 16px 64px', width: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24, marginBottom: 8 }}>
        <div>
          <div className="label" style={{ marginBottom: 2 }}>Content</div>
          <h1>Categories</h1>
        </div>
        <div
          onClick={() => router.push('/admin/categories/new')}
          style={{
            background: 'var(--action-primary-bg)', color: 'var(--action-primary-fg)',
            padding: '10px 18px', borderRadius: 'var(--r-2)', fontSize: 14, fontWeight: 500, cursor: 'pointer',
          }}
        >
          New category
        </div>
      </div>

      <div style={tableWrapStyle}>
        <div style={{ ...tableRowStyle, fontSize: 12, fontWeight: 500, color: 'var(--fg-muted)', textTransform: 'uppercase', letterSpacing: '0.03em', padding: '4px 20px' }}>
          <span style={{ flex: '1 1 auto' }}>Name</span>
          <span style={{ width: 180 }}>Slug</span>
          <span style={{ width: 120 }}>Posts</span>
          <span style={{ width: 100, textAlign: 'right' }}>Actions</span>
        </div>
        {categories.map(cat => (
          <div key={cat._id} style={tableRowStyle}>
            <span style={{ flex: '1 1 auto', minWidth: 0 }}>{cat.name}</span>
            <span style={{ width: 180 }} className="small">{cat.slug}</span>
            <span style={{ width: 120 }} className="small">{cat.postCount} posts</span>
            <div style={{ width: 100, display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
              <div style={iconActionStyle} onClick={() => router.push(`/admin/categories/${cat._id}`)} title="Edit">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z" /></svg>
              </div>
              <div style={iconActionDangerStyle} onClick={() => handleDelete(cat._id, cat.name)} title="Delete">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>
              </div>
            </div>
          </div>
        ))}
        {categories.length === 0 && (
          <div style={{ padding: 24, textAlign: 'center' }} className="small">No categories yet.</div>
        )}
      </div>
    </div>
  );
}
