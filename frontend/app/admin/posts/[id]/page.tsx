'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { API_ENDPOINTS } from '@/src/config/api';
import { apiFetch } from '@/src/lib/apiClient';
import PostForm, { Post } from '@/src/components/admin/PostForm';

export default function EditPostPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    apiFetch(`${API_ENDPOINTS.POSTS}/admin/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(data => setPost(data))
      .catch(() => setNotFound(true));
  }, [id]);

  if (notFound) {
    return (
      <div style={{ padding: '32px 64px' }}>
        <p>Post not found.</p>
        <div onClick={() => router.push('/admin/posts')} style={{ cursor: 'pointer', color: 'var(--bc-pine)' }}>← Back to Posts</div>
      </div>
    );
  }

  if (!post) return null;

  return <PostForm mode="edit" initialPost={post} />;
}
