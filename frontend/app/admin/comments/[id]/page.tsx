'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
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

const badgeStyle = (status: CommentStatus): React.CSSProperties => {
  const map: Record<CommentStatus, { bg: string; fg: string }> = {
    approved: { bg: 'var(--bc-sage)', fg: 'var(--bc-pine)' },
    pending: { bg: 'var(--bc-buttermilk)', fg: 'var(--bc-ink)' },
    spam: { bg: 'var(--bc-petal)', fg: 'var(--bc-terracotta)' },
  };
  const c = map[status];
  return {
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: 'var(--r-pill)',
    fontSize: 12,
    fontWeight: 500,
    background: c.bg,
    color: c.fg,
  };
};

const secondaryBtnStyle: React.CSSProperties = {
  border: '1px solid var(--border)',
  color: 'var(--fg)',
  borderRadius: 'var(--r-2)',
  padding: '10px 20px',
  fontSize: 14,
  fontWeight: 500,
  cursor: 'pointer',
};

const primaryBtnStyle: React.CSSProperties = {
  background: 'var(--action-primary-bg)',
  color: 'var(--action-primary-fg)',
  borderRadius: 'var(--r-2)',
  padding: '10px 20px',
  fontSize: 14,
  fontWeight: 500,
  cursor: 'pointer',
};

const dangerBtnStyle: React.CSSProperties = {
  background: 'var(--bc-terracotta)',
  color: 'var(--bc-ivory)',
  borderRadius: 'var(--r-2)',
  padding: '10px 20px',
  fontSize: 14,
  fontWeight: 500,
  cursor: 'pointer',
};

export default function AdminCommentDetail() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [comment, setComment] = useState<Comment | null>(null);

  useEffect(() => {
    apiFetch(`${API_ENDPOINTS.ADMIN.COMMENTS}/${id}`)
      .then(res => res.ok ? res.json() : null)
      .then(data => setComment(data))
      .catch(() => {});
  }, [id]);

  const updateStatus = async (status: CommentStatus) => {
    try {
      const res = await apiFetch(`${API_ENDPOINTS.ADMIN.COMMENTS}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) router.push('/admin/comments');
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
  };

  const handleDelete = async () => {
    if (!confirm('This comment will be permanently deleted. Continue?')) return;

    try {
      const res = await apiFetch(`${API_ENDPOINTS.ADMIN.COMMENTS}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        router.push('/admin/comments');
      } else {
        alert('Failed to delete, please try again.');
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
  };

  if (!comment) {
    return <div style={{ padding: '16px 64px' }} className="small">Loading…</div>;
  }

  return (
    <div style={{ padding: '16px 64px', maxWidth: 760, boxSizing: 'border-box' }}>
      <div
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--fg-muted)', fontSize: 13, cursor: 'pointer' }}
        onClick={() => router.push('/admin/comments')}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
        <span>Comments</span>
      </div>

      <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--r-3)', padding: 18, background: 'var(--bg-elevated)', marginTop: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <div style={{ fontWeight: 500, marginBottom: 4 }}>{comment.userId?.username ?? comment.authorName}</div>
            <div className="small" style={{ color: 'var(--fg-muted)' }}>
              on <span style={{ color: 'var(--bc-pine)' }}>{comment.postId?.title ?? '—'}</span> · {new Date(comment.createdAt).toLocaleDateString('en-US')}
            </div>
          </div>
          <span style={badgeStyle(comment.status)}>{comment.status}</span>
        </div>

        <p style={{ lineHeight: 1.7, whiteSpace: 'pre-wrap', marginBottom: 24 }}>{comment.content}</p>

        <div style={{ display: 'flex', gap: 10 }}>
          {comment.status !== 'approved' && (
            <div style={primaryBtnStyle} onClick={() => updateStatus('approved')}>Approve</div>
          )}
          {comment.status !== 'pending' && (
            <div style={secondaryBtnStyle} onClick={() => updateStatus('pending')}>Restore to pending</div>
          )}
          {comment.status !== 'spam' && (
            <div style={secondaryBtnStyle} onClick={() => updateStatus('spam')}>Mark as spam</div>
          )}
          <div style={dangerBtnStyle} onClick={handleDelete}>Delete</div>
        </div>
      </div>
    </div>
  );
}
