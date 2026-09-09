'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_ENDPOINTS } from '@/src/config/api';
import { apiFetch } from '@/src/lib/apiClient';
import { Category } from '@/src/components/admin/CategoryForm';

type Post = {
  _id: string;
  title: string;
  tags: string[];
  status: 'draft' | 'published';
  category: { _id: string; name: string; slug: string } | null;
  createdAt: string;
};

type Pagination = { total: number; page: number; limit: number; totalPages: number };

type StatusFilter = 'all' | 'draft' | 'published';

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

const filterBtnStyle = (active: boolean): React.CSSProperties => ({
  padding: '6px 14px',
  borderRadius: 'var(--r-pill)',
  fontSize: 13,
  cursor: 'pointer',
  background: active ? 'var(--bg-inverse)' : 'transparent',
  color: active ? 'var(--fg-onDark)' : 'var(--fg-muted)',
  border: active ? 'none' : '1px solid var(--border)',
});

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

const badgeStyle = (status: string): React.CSSProperties => ({
  display: 'inline-block',
  padding: '2px 10px',
  borderRadius: 'var(--r-pill)',
  fontSize: 12,
  fontWeight: 500,
  background: status === 'published' ? 'var(--bc-dew)' : 'var(--bc-petal)',
  color: status === 'published' ? 'var(--bc-forest)' : 'var(--bc-terracotta)',
});

export default function AdminPosts() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    apiFetch(API_ENDPOINTS.ADMIN.CATEGORIES)
      .then(res => res.json())
      .then(data => setCategories(data ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const statusQuery = statusFilter === 'all' ? '' : `&status=${statusFilter}`;
    const searchQuery = debouncedSearch ? `&search=${encodeURIComponent(debouncedSearch)}` : '';
    const categoryQuery = categoryFilter ? `&category=${categoryFilter}` : '';
    apiFetch(`${API_ENDPOINTS.ADMIN.POSTS}?page=${page}${statusQuery}${searchQuery}${categoryQuery}`)
      .then(res => res.json())
      .then(data => {
        setPosts(data.posts ?? []);
        setPagination(data.pagination ?? null);
      })
      .catch(() => {});
  }, [page, statusFilter, debouncedSearch, categoryFilter]);

  const changeFilter = (f: StatusFilter) => {
    setStatusFilter(f);
    setPage(1);
  };

  const toggleStatus = async (post: Post) => {
    const newStatus = post.status === 'published' ? 'draft' : 'published';
    try {
      const res = await apiFetch(`${API_ENDPOINTS.ADMIN.POSTS}/${post._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setPosts(prev => prev.map(p => p._id === post._id ? { ...p, status: newStatus } : p));
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const res = await apiFetch(`${API_ENDPOINTS.ADMIN.POSTS}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setPosts(prev => prev.filter(p => p._id !== id));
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
          <h1>Posts</h1>
        </div>
        <div
          onClick={() => router.push('/admin/posts/new')}
          style={{
            background: 'var(--action-primary-bg)', color: 'var(--action-primary-fg)',
            padding: '10px 18px', borderRadius: 'var(--r-2)', fontSize: 14, fontWeight: 500, cursor: 'pointer',
          }}
        >
          New post
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 8 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <div style={filterBtnStyle(statusFilter === 'all')} onClick={() => changeFilter('all')}>All</div>
          <div style={filterBtnStyle(statusFilter === 'published')} onClick={() => changeFilter('published')}>Published</div>
          <div style={filterBtnStyle(statusFilter === 'draft')} onClick={() => changeFilter('draft')}>Draft</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <select
            value={categoryFilter}
            onChange={e => { setCategoryFilter(e.target.value); setPage(1); }}
            style={{
              border: '1px solid var(--border)', borderRadius: 'var(--r-3)', padding: '8px 12px',
              fontSize: 14, background: 'var(--bg)', color: 'var(--fg)',
            }}
          >
            <option value="">All categories</option>
            {categories.map(cat => (
              <option key={cat._id} value={cat._id}>{cat.name}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Search posts…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              border: '1px solid var(--border)', borderRadius: 'var(--r-3)', padding: '8px 12px',
              fontSize: 14, background: 'var(--bg)', color: 'var(--fg)', width: 220,
            }}
          />
        </div>
      </div>

      <div style={tableWrapStyle}>
        {posts.map(post => (
          <div key={post._id} style={tableRowStyle}>
            <div style={{ flex: '1 1 auto', minWidth: 0 }}>
              <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{post.title}</div>
              {post.tags.length > 0 && <div className="small">{post.tags.join(', ')}</div>}
            </div>
            <span style={{ width: 130 }} className="small">{post.category?.name ?? '—'}</span>
            <span style={{ width: 110 }}><span style={badgeStyle(post.status)}>{post.status}</span></span>
            <span style={{ width: 120 }} className="small">{new Date(post.createdAt).toLocaleDateString('en-US')}</span>
            <div style={{ width: 110, display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
              <div style={iconActionStyle} onClick={() => toggleStatus(post)} title={post.status === 'published' ? 'Unpublish' : 'Publish'}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
              </div>
              <div style={iconActionStyle} onClick={() => router.push(`/admin/posts/${post._id}`)} title="Edit">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z" /></svg>
              </div>
              <div style={iconActionDangerStyle} onClick={() => handleDelete(post._id, post.title)} title="Delete">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>
              </div>
            </div>
          </div>
        ))}
        {posts.length === 0 && (
          <div style={{ padding: 24, textAlign: 'center' }} className="small">No posts match this filter.</div>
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
