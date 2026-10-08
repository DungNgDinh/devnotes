import { API_ENDPOINTS } from '@/src/config/api';

export type Post = {
  _id: string;
  title: string;
  slug: string;
  content: string;
  tags: string[];
  coverImage: string;
  createdAt: string;
  category: { _id: string; name: string; slug: string } | null;
  seo: { metaTitle: string; metaDescription: string };
};

export type PaginationInfo = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export function excerptOf(content: string) {
  const plain = content.replace(/[#*`>_[\]!-]/g, ' ').replace(/\s+/g, ' ').trim();
  return plain.length > 160 ? `${plain.slice(0, 160).trimEnd()}…` : plain;
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  try {
    const res = await fetch(API_ENDPOINTS.POST_BY_SLUG(slug), { cache: 'no-store' });
    if (!res.ok) return null;

    return await res.json();
  } catch {
    return null;
  }
}

export async function getRelatedPosts(postId: string): Promise<Post[]> {
  try {
    const res = await fetch(API_ENDPOINTS.RELATED_POSTS(postId), { cache: 'no-store' });
    if (!res.ok) return [];

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function getPosts({
  page,
  limit = 9,
  category,
  search,
}: {
  page: number;
  limit?: number;
  category?: string;
  search?: string;
}): Promise<{ posts: Post[]; pagination: PaginationInfo | null }> {
  try {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (category) params.set('category', category);
    if (search) params.set('search', search);

    const res = await fetch(`${API_ENDPOINTS.POSTS}?${params}`, { cache: 'no-store' });
    if (!res.ok) return { posts: [], pagination: null };

    const data = await res.json();
    return { posts: Array.isArray(data.posts) ? data.posts : [], pagination: data.pagination ?? null };
  } catch {
    return { posts: [], pagination: null };
  }
}
