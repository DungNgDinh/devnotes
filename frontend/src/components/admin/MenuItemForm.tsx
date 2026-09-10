'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_ENDPOINTS } from '@/src/config/api';
import { apiFetch } from '@/src/lib/apiClient';

export type MenuItem = {
  _id: string;
  label: string;
  url: string;
  order: number;
  parentId: { _id: string; label: string } | null;
};

const fieldLabelStyle: React.CSSProperties = { display: 'block', marginBottom: 6 };

const inputStyle: React.CSSProperties = {
  border: '1px solid var(--border)',
  borderRadius: 'var(--r-3)',
  padding: '10px 12px',
  fontSize: 14,
  color: 'var(--fg)',
  background: 'var(--bg)',
  width: '100%',
  boxSizing: 'border-box',
  fontFamily: 'var(--font-body)',
};

export default function MenuItemForm({
  mode,
  initialItem,
}: {
  mode: 'create' | 'edit';
  initialItem?: MenuItem;
}) {
  const router = useRouter();
  const [label, setLabel] = useState(initialItem?.label ?? '');
  const [url, setUrl] = useState(initialItem?.url ?? '');
  const [parentId, setParentId] = useState(initialItem?.parentId?._id ?? '');
  const [parentOptions, setParentOptions] = useState<MenuItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch(API_ENDPOINTS.ADMIN.MENU)
      .then(res => res.json())
      .then((items: MenuItem[]) => setParentOptions(items.filter(i => i._id !== initialItem?._id)))
      .catch(() => {});
  }, [initialItem?._id]);

  const handleSubmit = async () => {
    setSubmitting(true);

    const payload = {
      label,
      url,
      parentId: parentId || null,
      order: initialItem?.order ?? parentOptions.reduce((max, i) => Math.max(max, i.order), -1) + 1,
    };
    const requestUrl = mode === 'edit' ? `${API_ENDPOINTS.ADMIN.MENU}/${initialItem!._id}` : API_ENDPOINTS.ADMIN.MENU;
    const method = mode === 'edit' ? 'PUT' : 'POST';

    try {
      const res = await apiFetch(requestUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.push('/admin/menu');
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.message ?? 'Failed to save, please try again.');
        setSubmitting(false);
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
  };

  return (
    <div style={{ padding: '16px 64px', maxWidth: 640, boxSizing: 'border-box' }}>
      <div
        onClick={() => router.push('/admin/menu')}
        style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', color: 'var(--fg-muted)', fontSize: 13, width: 'fit-content' }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
        <span>Menu</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, margin: '16px 0 32px 0' }}>
        <h1>{mode === 'edit' ? 'Edit menu item' : 'Add menu item'}</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <div
            onClick={() => router.push('/admin/menu')}
            style={{ padding: '10px 18px', borderRadius: 'var(--r-2)', fontSize: 14, cursor: 'pointer', border: '1px solid var(--border)' }}
          >
            Cancel
          </div>
          <div
            onClick={() => !submitting && handleSubmit()}
            style={{
              padding: '10px 18px',
              borderRadius: 'var(--r-2)',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
              background: 'var(--action-primary-bg)',
              color: 'var(--action-primary-fg)',
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? 'Saving…' : 'Save'}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
          <label className="label" style={fieldLabelStyle}>Label</label>
          <input
            type="text"
            placeholder="e.g. Home"
            value={label}
            onChange={e => setLabel(e.target.value)}
            style={{ ...inputStyle, fontSize: 20, padding: '10px 0', border: 'none', borderBottom: '1px solid var(--border)', borderRadius: 0 }}
          />
        </div>
        <div>
          <label className="label" style={fieldLabelStyle}>URL</label>
          <input
            type="text"
            placeholder="e.g. /home"
            value={url}
            onChange={e => setUrl(e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label className="label" style={fieldLabelStyle}>Parent (optional)</label>
          <select value={parentId} onChange={e => setParentId(e.target.value)} style={inputStyle}>
            <option value="">— None —</option>
            {parentOptions.map(opt => (
              <option key={opt._id} value={opt._id}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
