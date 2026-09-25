import Link from 'next/link';
import { API_URL } from '@/src/config/api';
import { excerptOf, type Post } from '@/src/lib/posts';

export default function PostCard({ post }: { post: Post }) {
  return (
    <article className="post-card">
      <Link href={`/blog/${post.slug}`} className="post-card__image">
        {post.coverImage ? (
          <img src={`${API_URL}${post.coverImage}`} alt={post.title} />
        ) : (
          <span className="post-card__monogram">{post.title[0]?.toUpperCase()}</span>
        )}
      </Link>
      <div className="post-card__body">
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
  );
}
