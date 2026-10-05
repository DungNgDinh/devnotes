import { API_ENDPOINTS } from '@/src/config/api';

export type Comment = {
  _id: string;
  content: string;
  authorName: string;
  userId: { _id: string; username: string } | null;
  createdAt: string;
};

export async function getPostComments(postId: string): Promise<Comment[]> {
  try {
    const res = await fetch(API_ENDPOINTS.POST_COMMENTS(postId), { cache: 'no-store' });
    if (!res.ok) return [];

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function submitComment(
  postId: string,
  { content, authorName, token }: { content: string; authorName?: string; token?: string | null }
): Promise<{ ok: boolean; message?: string }> {
  try {
    const res = await fetch(API_ENDPOINTS.POST_COMMENTS(postId), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ content, authorName }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, message: data.message || 'Failed to submit comment' };

    return { ok: true };
  } catch {
    return { ok: false, message: 'Network error — please try again' };
  }
}
