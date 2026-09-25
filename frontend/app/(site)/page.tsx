'use client';
import { useEffect, useState } from 'react';
import { API_ENDPOINTS } from '@/src/config/api';

type Post = {
  _id: string;
  title: string;
  content: string;
  createdAt: string;
};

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
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 py-12">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Personal Blog</h1>
          <p className="text-lg text-gray-600">A place to document what I learn and think</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <section>
          <h2 className="text-2xl font-semibold text-gray-800 mb-8">Latest Posts</h2>

          {loading && (
            <p className="text-gray-500 text-center">Loading...</p>
          )}

          {!loading && posts.length === 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-10 text-center">
              <p className="text-gray-600">No posts yet.</p>
            </div>
          )}

          {!loading && posts.map(post => (
            <article key={post._id} className="bg-white rounded-lg border border-gray-200 p-6 mb-4">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{post.title}</h3>
              <p className="text-sm text-gray-500 mb-3">
                {new Date(post.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric', month: 'long', day: 'numeric'
                })}
              </p>
              <p className="text-gray-700 line-clamp-3">{post.content}</p>
            </article>
          ))}
        </section>
      </main>

      <footer className="bg-white border-t border-gray-200 py-8 mt-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} - Personal Blog. Keep it simple.
          </p>
        </div>
      </footer>
    </div>
  );
}
