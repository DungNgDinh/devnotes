import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { API_URL } from '@/src/config/api';
import { excerptOf, getPostBySlug, getRelatedPosts } from '@/src/lib/posts';
import { getPostComments } from '@/src/lib/comments';
import PostContent from '@/src/components/site/PostContent';
import CommentSection from '@/src/components/site/CommentSection';
import PostCard from '@/src/components/site/PostCard';
import ShareButton from '@/src/components/site/ShareButton';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};

  const title = post.seo.metaTitle || post.title;
  const description = post.seo.metaDescription || excerptOf(post.content);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      images: post.coverImage ? [`${API_URL}${post.coverImage}`] : [],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const [comments, relatedPosts] = await Promise.all([
    getPostComments(post._id),
    getRelatedPosts(post._id),
  ]);

  return (
    <main className="post-section">
      {post.coverImage && (
        <div className="post-detail__cover">
          <img src={`${API_URL}${post.coverImage}`} alt={post.title} />
        </div>
      )}

      <div className="post-detail__meta">
        <div className="post-detail__meta-left">
          {post.category && (
            <Link href={`/category/${post.category.slug}`} className="post-card__category">
              {post.category.name}
            </Link>
          )}
          <span className="post-card__meta">
            {new Date(post.createdAt).toLocaleDateString('en-US', {
              year: 'numeric', month: 'long', day: 'numeric',
            })}
          </span>
        </div>
        <ShareButton title={post.title} />
      </div>

      <h1 className="post-section__title">{post.title}</h1>

      {post.tags.length > 0 && (
        <div className="post-detail__tags">
          {post.tags.map(tag => (
            <span key={tag} className="post-detail__tag">{tag}</span>
          ))}
        </div>
      )}

      <PostContent content={post.content} />

      <CommentSection postId={post._id} initialComments={comments} />

      {relatedPosts.length > 0 && (
        <section className="related-posts">
          <h2 className="post-section__title">Related posts</h2>
          <div className="post-grid">
            {relatedPosts.map(related => (
              <PostCard key={related._id} post={related} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
