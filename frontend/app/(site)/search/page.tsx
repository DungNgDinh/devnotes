import { getPosts } from '@/src/lib/posts';
import PostCard from '@/src/components/site/PostCard';
import Pagination from '@/src/components/site/Pagination';

const PAGE_SIZE = 9;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q, page: pageParam } = await searchParams;
  const query = (q ?? '').trim();
  const page = Math.max(1, parseInt(pageParam ?? '1', 10) || 1);

  const { posts, pagination } = query
    ? await getPosts({ page, limit: PAGE_SIZE, search: query })
    : { posts: [], pagination: null };

  return (
    <main className="post-section">
      <div className="post-section__heading">
        <h1 className="post-section__title">Search</h1>
        <p className="post-section__subtitle">
          {query ? `Results for "${query}"` : 'Enter a keyword to search posts.'}
        </p>
      </div>

      {query && posts.length === 0 && (
        <p className="post-section__empty">No posts found for &quot;{query}&quot;.</p>
      )}

      {posts.length > 0 && (
        <div className="post-grid">
          {posts.map(post => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}

      {pagination && query && (
        <Pagination pagination={pagination} currentPage={page} basePath={`/search?q=${encodeURIComponent(query)}`} />
      )}
    </main>
  );
}
