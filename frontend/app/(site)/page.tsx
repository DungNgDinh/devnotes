import Link from 'next/link';
import { API_ENDPOINTS, API_URL } from '@/src/config/api';

const PAGE_SIZE = 9;

type Post = {
  _id: string;
  title: string;
  slug: string;
  content: string;
  tags: string[];
  coverImage: string;
  createdAt: string;
};

type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

function excerptOf(content: string) {
  const plain = content.replace(/[#*`>_[\]!-]/g, ' ').replace(/\s+/g, ' ').trim();
  return plain.length > 160 ? `${plain.slice(0, 160).trimEnd()}…` : plain;
}

async function getPosts(page: number): Promise<{ posts: Post[]; pagination: Pagination | null }> {
  try {
    const res = await fetch(`${API_ENDPOINTS.POSTS}?page=${page}&limit=${PAGE_SIZE}`, { cache: 'no-store' });
    if (!res.ok) return { posts: [], pagination: null };

    const data = await res.json();
    return { posts: Array.isArray(data.posts) ? data.posts : [], pagination: data.pagination ?? null };
  } catch {
    return { posts: [], pagination: null };
  }
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam ?? '1', 10) || 1);
  const { posts, pagination } = await getPosts(page);

  return (
    <main className="post-section">
      <div className="post-section__heading">
        <h1 className="post-section__title">Latest Posts</h1>
        <p className="post-section__subtitle">Notes and essays, freshly written.</p>
      </div>

      {posts.length === 0 && (
        <p className="post-section__empty">No posts yet — check back soon.</p>
      )}

      {posts.length > 0 && (
        <div className="post-grid">
          {posts.map(post => (
            <article key={post._id} className="post-card">
              <Link href={`/blog/${post.slug}`} className="post-card__image">
                {post.coverImage ? (
                  <img src={`${API_URL}${post.coverImage}`} alt={post.title} />
                ) : (
                  <span className="post-card__monogram">{post.title[0]?.toUpperCase()}</span>
                )}
              </Link>
              <div className="post-card__body">
                <span className="post-card__meta">
                  {new Date(post.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'long', day: 'numeric',
                  })}
                </span>
                <h3 className="post-card__title">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p className="post-card__excerpt">{excerptOf(post.content)}</p>
                {post.tags.length > 0 && (
                  <div className="post-card__tags">
                    {post.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="post-card__tag">{tag}</span>
                    ))}
                  </div>
                )}
                <Link href={`/blog/${post.slug}`} className="post-card__readmore">
                  Read the post →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <nav className="pagination" aria-label="Pagination">
          <Link
            href={page <= 1 ? '#' : `/?page=${page - 1}`}
            aria-disabled={page <= 1}
            className={`pagination__btn${page <= 1 ? ' pagination__btn--disabled' : ''}`}
          >
            ← Previous
          </Link>
          <span className="pagination__status">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Link
            href={page >= pagination.totalPages ? '#' : `/?page=${page + 1}`}
            aria-disabled={page >= pagination.totalPages}
            className={`pagination__btn${page >= pagination.totalPages ? ' pagination__btn--disabled' : ''}`}
          >
            Next →
          </Link>
        </nav>
      )}
    </main>
  );
}
