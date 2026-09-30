import { notFound } from 'next/navigation';
import { getPostBySlug } from '@/src/lib/posts';
import PostContent from '@/src/components/site/PostContent';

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
      <PostContent content={post.content} />
    </main>
  );
}
