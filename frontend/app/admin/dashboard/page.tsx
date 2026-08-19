'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_ENDPOINTS } from '@/src/config/api';
import { apiFetch } from '@/src/lib/apiClient';

type Stats = {
  posts: { draft: number; published: number; total: number };
  comments: { pending: number; approved: number; total: number };
  users: { admins: number; readers: number; total: number };
};

type Post = {
  _id: string;
  title: string;
  status: 'draft' | 'published';
  createdAt: string;
};

const statCardStyle: React.CSSProperties = {
  background: 'var(--bg-elevated)',
  border: '1px solid var(--border)',
  borderRadius: 'var(--r-3)',
  padding: '20px',
  boxShadow: '0 1px 3px var(--bc-shadow-soft)',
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

const newPostBtnStyle: React.CSSProperties = {
  background: 'var(--bg-inverse)',
  color: 'var(--fg-onDark)',
  padding: '10px 18px',
  borderRadius: 'var(--r-2)',
  fontSize: 14,
  fontWeight: 500,
  cursor: 'pointer',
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

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const router = useRouter();

  useEffect(() => {
    apiFetch(API_ENDPOINTS.ADMIN.STATS)
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(() => {});

    apiFetch(`${API_ENDPOINTS.POSTS}/admin?limit=5`)
      .then(res => res.json())
      .then(data => setRecentPosts(data.posts ?? []))
      .catch(() => {});
  }, []);

  return (
    <div style={{ padding: '32px 64px', width: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24, marginBottom: 20 }}>
        <div>
          <div className="label" style={{ marginBottom: 4 }}>Overview</div>
          <h1>Dashboard</h1>
        </div>
        <div style={newPostBtnStyle} onClick={() => router.push('/admin/posts')}>New post</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        <div style={statCardStyle}>
          <div className="label" style={{ marginBottom: 8 }}>Posts</div>
          <div style={{ fontSize: 28, marginBottom: 6 }}>{stats?.posts.total ?? '—'}</div>
          <div className="small">{stats?.posts.published ?? 0} published · {stats?.posts.draft ?? 0} draft</div>
        </div>

        <div style={statCardStyle}>
          <div className="label" style={{ marginBottom: 8 }}>Comments</div>
          <div style={{ fontSize: 28, marginBottom: 6 }}>{stats?.comments.total ?? '—'}</div>
          <div className="small">{stats?.comments.pending ?? 0} pending · {stats?.comments.approved ?? 0} approved</div>
        </div>

        <div style={statCardStyle}>
          <div className="label" style={{ marginBottom: 8 }}>Users</div>
          <div style={{ fontSize: 28, marginBottom: 6 }}>{stats?.users.total ?? '—'}</div>
          <div className="small">{stats?.users.admins ?? 0} admin · {stats?.users.readers ?? 0} reader</div>
        </div>
      </div>

      <div className="label" style={{ marginBottom: 8 }}>Recent posts</div>
      <div style={tableWrapStyle}>
        {recentPosts.map(post => (
          <div key={post._id} style={tableRowStyle}>
            <span style={{ flex: '1 1 auto', minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} className="small">
              {post.title}
            </span>
            <span style={{ width: 120 }} className="small">
              {new Date(post.createdAt).toLocaleDateString('en-US')}
            </span>
            <span style={{ width: 110 }}>
              <span style={badgeStyle(post.status)}>{post.status}</span>
            </span>
          </div>
        ))}
        {recentPosts.length === 0 && (
          <div style={{ padding: '20px', textAlign: 'center' }} className="small">No posts yet.</div>
        )}
      </div>
    </div>
  );
}
