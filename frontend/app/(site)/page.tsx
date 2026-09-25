import { getPosts } from '@/src/lib/posts';
import PostCard from '@/src/components/site/PostCard';
import Pagination from '@/src/components/site/Pagination';

const PAGE_SIZE = 9;

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam ?? '1', 10) || 1);
  const { posts, pagination } = await getPosts({ page, limit: PAGE_SIZE });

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
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}

      {pagination && <Pagination pagination={pagination} currentPage={page} basePath="/" />}
    </main>
  );
}
