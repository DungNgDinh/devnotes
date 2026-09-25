'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { API_ENDPOINTS, API_URL } from '@/src/config/api';

type Post = {
  _id: string;
  title: string;
  slug: string;
  content: string;
  tags: string[];
  coverImage: string;
  createdAt: string;
};

function excerptOf(content: string) {
  const plain = content.replace(/[#*`>_[\]!-]/g, ' ').replace(/\s+/g, ' ').trim();
  return plain.length > 160 ? `${plain.slice(0, 160).trimEnd()}…` : plain;
}

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(API_ENDPOINTS.POSTS)
      .then(res => res.json())
      .then(data => setPosts(Array.isArray(data.posts) ? data.posts : []))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="post-section">
      <div className="post-section__heading">
        <h1 className="post-section__title">Latest Posts</h1>
        <p className="post-section__subtitle">Notes and essays, freshly written.</p>
      </div>

      {loading && <p className="post-section__loading">Loading…</p>}

      {!loading && posts.length === 0 && (
        <p className="post-section__empty">No posts yet — check back soon.</p>
      )}

      {!loading && posts.length > 0 && (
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
    </main>
  );
}
