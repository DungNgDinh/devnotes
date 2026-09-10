'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_ENDPOINTS } from '@/src/config/api';
import { apiFetch } from '@/src/lib/apiClient';
import type { MenuItem } from '@/src/components/admin/MenuItemForm';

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

export default function AdminMenu() {
  const router = useRouter();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [dragId, setDragId] = useState<string | null>(null);

  const loadItems = () => {
    apiFetch(API_ENDPOINTS.ADMIN.MENU)
      .then(res => res.json())
      .then(data => setItems(data ?? []))
      .catch(() => {});
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleDelete = async (id: string, label: string) => {
    if (!confirm(`Are you sure you want to remove "${label}" from the menu?`)) return;

    try {
      const res = await apiFetch(`${API_ENDPOINTS.ADMIN.MENU}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setItems(prev => prev.filter(i => i._id !== id));
      } else {
        alert('Failed to delete, please try again.');
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
  };

  const handleDrop = async (targetId: string) => {
    if (!dragId || dragId === targetId) {
      setDragId(null);
      return;
    }

    const reordered = [...items];
    const fromIdx = reordered.findIndex(i => i._id === dragId);
    const toIdx = reordered.findIndex(i => i._id === targetId);
    if (fromIdx < 0 || toIdx < 0) {
      setDragId(null);
      return;
    }

    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    reordered.forEach((it, idx) => { it.order = idx; });

    setItems(reordered);
    setDragId(null);

    try {
      const res = await apiFetch(`${API_ENDPOINTS.ADMIN.MENU}/reorder`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: reordered.map(i => ({ id: i._id, order: i.order })) }),
      });
      if (res.ok) {
        setItems(await res.json());
      } else {
        loadItems();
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
          <h1>Menu</h1>
        </div>
        <div
          onClick={() => router.push('/admin/menu/new')}
          style={{
            background: 'var(--action-primary-bg)', color: 'var(--action-primary-fg)',
            padding: '10px 18px', borderRadius: 'var(--r-2)', fontSize: 14, fontWeight: 500, cursor: 'pointer',
          }}
        >
          Add item
        </div>
      </div>

      <div style={tableWrapStyle}>
        <div style={{ ...tableRowStyle, fontSize: 12, fontWeight: 500, color: 'var(--fg-muted)', textTransform: 'uppercase', letterSpacing: '0.03em', padding: '4px 20px' }}>
          <span style={{ width: 44 }}></span>
          <span style={{ flex: '1 1 auto' }}>Label</span>
          <span style={{ width: 200 }}>URL</span>
          <span style={{ width: 140 }}>Parent</span>
          <span style={{ width: 100, textAlign: 'right' }}>Actions</span>
        </div>
        {items.map(item => (
          <div
            key={item._id}
            style={tableRowStyle}
            draggable
            onDragStart={() => setDragId(item._id)}
            onDragOver={e => e.preventDefault()}
            onDrop={() => handleDrop(item._id)}
            onDragEnd={() => setDragId(null)}
          >
            <div style={{ width: 44, cursor: 'grab', color: 'var(--fg-muted)', display: 'flex', alignItems: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="9" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="18" r="1" /></svg>
            </div>
            <span style={{ flex: '1 1 auto', minWidth: 0 }} className="body-3">{item.label}</span>
            <span style={{ width: 200 }} className="small">{item.url}</span>
            <span style={{ width: 140 }} className="small">{item.parentId?.label ?? '—'}</span>
            <div style={{ width: 100, display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
              <div style={iconActionStyle} onClick={() => router.push(`/admin/menu/${item._id}`)} title="Edit">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z" /></svg>
              </div>
              <div style={iconActionDangerStyle} onClick={() => handleDelete(item._id, item.label)} title="Delete">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div style={{ padding: 24, textAlign: 'center' }} className="small">No menu items yet.</div>
        )}
      </div>
    </div>
  );
}
