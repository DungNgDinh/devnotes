'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_ENDPOINTS } from '@/src/config/api';
import { apiFetch } from '@/src/lib/apiClient';

type CommentStatus = 'pending' | 'approved' | 'spam';

type Comment = {
  _id: string;
  content: string;
  authorName: string;
  userId: { username: string } | null;
  postId: { title: string; slug: string } | null;
  status: CommentStatus;
  createdAt: string;
};

type Pagination = { total: number; page: number; limit: number; totalPages: number };

type StatusFilter = 'all' | CommentStatus;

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

const badgeStyle = (status: CommentStatus): React.CSSProperties => {
  const map: Record<CommentStatus, { bg: string; fg: string }> = {
    approved: { bg: 'var(--bc-sage)', fg: 'var(--bc-pine)' },
    pending: { bg: 'var(--bc-buttermilk)', fg: 'var(--bc-ink)' },
    spam: { bg: 'var(--bc-petal)', fg: 'var(--bc-terracotta)' },
  };
  const c = map[status];
  return {
    display: 'inline-block',
    padding: '2px 10px',
    borderRadius: 'var(--r-pill)',
    fontSize: 12,
    fontWeight: 500,
    background: c.bg,
    color: c.fg,
  };
};

export default function AdminComments() {
  const router = useRouter();
  const [comments, setComments] = useState<Comment[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  useEffect(() => {
    const statusQuery = statusFilter === 'all' ? '' : `&status=${statusFilter}`;
    apiFetch(`${API_ENDPOINTS.ADMIN.COMMENTS}?page=${page}${statusQuery}`)
      .then(res => res.json())
      .then(data => {
        setComments(data.comments ?? []);
        setPagination(data.pagination ?? null);
      })
      .catch(() => {});
  }, [page, statusFilter]);

  const changeFilter = (f: StatusFilter) => {
    setStatusFilter(f);
    setPage(1);
  };

  const updateStatus = async (comment: Comment, status: CommentStatus) => {
    try {
      const res = await apiFetch(`${API_ENDPOINTS.ADMIN.COMMENTS}/${comment._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setComments(prev => prev.map(c => c._id === comment._id ? { ...c, status } : c));
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('This comment will be permanently deleted. Continue?')) return;

    try {
      const res = await apiFetch(`${API_ENDPOINTS.ADMIN.COMMENTS}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setComments(prev => prev.filter(c => c._id !== id));
      } else {
        alert('Failed to delete, please try again.');
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
  };

  return (
    <div style={{ padding: '32px 64px 16px 64px', width: '100%', boxSizing: 'border-box' }}>
      <div className="label" style={{ marginBottom: 2 }}>Content</div>
      <h1 style={{ marginBottom: 8 }}>Comments</h1>

      <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
        <div style={filterBtnStyle(statusFilter === 'all')} onClick={() => changeFilter('all')}>All</div>
        <div style={filterBtnStyle(statusFilter === 'pending')} onClick={() => changeFilter('pending')}>Pending</div>
        <div style={filterBtnStyle(statusFilter === 'approved')} onClick={() => changeFilter('approved')}>Approved</div>
        <div style={filterBtnStyle(statusFilter === 'spam')} onClick={() => changeFilter('spam')}>Spam</div>
      </div>

      <div style={tableWrapStyle}>
        {comments.map(comment => (
          <div key={comment._id} style={tableRowStyle}>
            <div
              style={{ flex: '1 1 auto', minWidth: 0, cursor: 'pointer' }}
              onClick={() => router.push(`/admin/comments/${comment._id}`)}
            >
              <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{comment.content}</div>
              <div className="small">{comment.userId?.username ?? comment.authorName}</div>
            </div>
            <span style={{ width: 150, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} className="small">
              {comment.postId?.title ?? '—'}
            </span>
            <span style={{ width: 110 }}><span style={badgeStyle(comment.status)}>{comment.status}</span></span>
            <span style={{ width: 120 }} className="small">{new Date(comment.createdAt).toLocaleDateString('en-US')}</span>
            <div style={{ width: 150, display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
              {comment.status !== 'approved' && (
                <div style={iconActionStyle} onClick={() => updateStatus(comment, 'approved')} title="Approve">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><polyline points="20 6 9 17 4 12" /></svg>
                </div>
              )}
              {comment.status !== 'pending' && (
                <div style={iconActionStyle} onClick={() => updateStatus(comment, 'pending')} title="Restore to pending">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 .49-9.5L1 10" /></svg>
                </div>
              )}
              {comment.status !== 'spam' && (
                <div style={iconActionStyle} onClick={() => updateStatus(comment, 'spam')} title="Spam">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="10" /><line x1="4.9" y1="4.9" x2="19.1" y2="19.1" /></svg>
                </div>
              )}
              <div style={iconActionDangerStyle} onClick={() => handleDelete(comment._id)} title="Delete">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>
              </div>
            </div>
          </div>
        ))}
        {comments.length === 0 && (
          <div style={{ padding: 24, textAlign: 'center' }} className="small">No comments match this filter.</div>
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
