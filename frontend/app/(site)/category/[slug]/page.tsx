import { API_ENDPOINTS } from '@/src/config/api';
import { getPosts } from '@/src/lib/posts';
import PostCard from '@/src/components/site/PostCard';
import Pagination from '@/src/components/site/Pagination';

const PAGE_SIZE = 9;

type Category = {
  _id: string;
  name: string;
  slug: string;
};

function titleFromSlug(slug: string) {
  return slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

async function getCategoryName(slug: string): Promise<string> {
  try {
    const res = await fetch(API_ENDPOINTS.CATEGORIES, { cache: 'no-store' });
    if (!res.ok) return titleFromSlug(slug);

    const categories: Category[] = await res.json();
    return categories.find(c => c.slug === slug)?.name ?? titleFromSlug(slug);
  } catch {
    return titleFromSlug(slug);
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam ?? '1', 10) || 1);

  const [categoryName, { posts, pagination }] = await Promise.all([
    getCategoryName(slug),
    getPosts({ page, limit: PAGE_SIZE, category: slug }),
  ]);

  return (
    <main className="post-section">
      <div className="post-section__heading">
        <h1 className="post-section__title">{categoryName}</h1>
        <p className="post-section__subtitle">Posts filed under {categoryName}.</p>
      </div>

      {posts.length === 0 && (
        <p className="post-section__empty">No posts in this category yet.</p>
      )}

      {posts.length > 0 && (
        <div className="post-grid">
          {posts.map(post => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}

      {pagination && <Pagination pagination={pagination} currentPage={page} basePath={`/category/${slug}`} />}
    </main>
  );
}
