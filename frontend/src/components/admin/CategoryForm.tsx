'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_ENDPOINTS } from '@/src/config/api';
import { apiFetch } from '@/src/lib/apiClient';

export type Category = {
  _id: string;
  name: string;
  slug: string;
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

export default function CategoryForm({
  mode,
  initialCategory,
}: {
  mode: 'create' | 'edit';
  initialCategory?: Category;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialCategory?.name ?? '');
  const [slug, setSlug] = useState(initialCategory?.slug ?? '');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setSubmitting(true);

    const payload = { name, slug };
    const url = mode === 'edit' ? `${API_ENDPOINTS.ADMIN.CATEGORIES}/${initialCategory!._id}` : API_ENDPOINTS.ADMIN.CATEGORIES;
    const method = mode === 'edit' ? 'PUT' : 'POST';

    try {
      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.push('/admin/categories');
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
        onClick={() => router.push('/admin/categories')}
        style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', color: 'var(--fg-muted)', fontSize: 13, width: 'fit-content' }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
        <span>Categories</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, margin: '16px 0 32px 0' }}>
        <h1>{mode === 'edit' ? 'Edit category' : 'New category'}</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <div
            onClick={() => router.push('/admin/categories')}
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
          <label className="label" style={fieldLabelStyle}>Name</label>
          <input
            type="text"
            placeholder="e.g. Tutorials"
            value={name}
            onChange={e => setName(e.target.value)}
            style={{ ...inputStyle, fontSize: 20, padding: '10px 0', border: 'none', borderBottom: '1px solid var(--border)', borderRadius: 0 }}
          />
        </div>
        <div>
          <label className="label" style={fieldLabelStyle}>Slug</label>
          <input
            type="text"
            placeholder="e.g. tutorials"
            value={slug}
            onChange={e => setSlug(e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>
    </div>
  );
}
