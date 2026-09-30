import { notFound } from 'next/navigation';
import { getPostBySlug } from '@/src/lib/posts';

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

  return (
    <main className="post-section">
      <h1 className="post-section__title">{post.title}</h1>
      <div>{post.content}</div>
    </main>
  );
}
