'use client';

import { useState } from 'react';
import { useAuthToken } from '@/src/lib/useAuthToken';
import { submitComment, type Comment } from '@/src/lib/comments';

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

export default function CommentSection({
  postId,
  initialComments,
}: {
  postId: string;
  initialComments: Comment[];
}) {
  const { isLoggedIn, username } = useAuthToken();
  const [content, setContent] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const token = localStorage.getItem('token');
    const result = await submitComment(postId, { content, authorName, token });

    setSubmitting(false);

    if (!result.ok) {
      setError(result.message ?? 'Failed to submit comment');
      return;
    }

    setContent('');
    setAuthorName('');
    setSubmitted(true);
  };

  return (
    <section className="comment-section">
      <h2 className="comment-section__title">Comments ({initialComments.length})</h2>

      {initialComments.length === 0 && (
        <p className="comment-section__empty">No comments yet — be the first to share your thoughts.</p>
      )}

      {initialComments.length > 0 && (
        <ul className="comment-list">
          {initialComments.map(comment => (
            <li key={comment._id} className="comment-item">
              <div className="comment-item__meta">
                <span className="comment-item__author">{comment.userId?.username || comment.authorName}</span>
                <span className="comment-item__date">{formatDate(comment.createdAt)}</span>
              </div>
              <p className="comment-item__content">{comment.content}</p>
            </li>
          ))}
        </ul>
      )}

      <form className="comment-form" onSubmit={handleSubmit}>
        {submitted && (
          <p className="comment-form__success">Thanks — your comment was submitted and is awaiting approval.</p>
        )}
        {error && <p className="comment-form__error">{error}</p>}

        {!isLoggedIn && (
          <input
            type="text"
            placeholder="Your name"
            value={authorName}
            onChange={e => setAuthorName(e.target.value)}
            className="comment-form__input"
            required
          />
        )}
        {isLoggedIn && (
          <p className="comment-form__as">Commenting as <strong>{username}</strong></p>
        )}

        <textarea
          placeholder="Write a comment…"
          value={content}
          onChange={e => setContent(e.target.value)}
          className="comment-form__textarea"
          rows={4}
          required
        />

        <button type="submit" className="comment-form__submit" disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit comment'}
        </button>
      </form>
    </section>
  );
}
