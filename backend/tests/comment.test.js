const request = require('supertest');
const app = require('../src/app');
const Comment = require('../src/models/comment.model');
const Post = require('../src/models/post.model');
const User = require('../src/models/user.model');
const { adminAuthHeader, readerAuthHeader } = require('./helpers/auth');

describe('POST /api/posts/:id/comments', () => {
  it('lets a guest comment with an authorName', async () => {
    const post = await Post.create({ title: 'Post', content: 'content', status: 'published' });

    const res = await request(app)
      .post(`/api/posts/${post._id}/comments`)
      .send({ content: 'Nice post!', authorName: 'Guest Tran' });

    expect(res.status).toBe(201);
    expect(res.body.authorName).toBe('Guest Tran');
    expect(res.body.userId).toBeFalsy();
  });

  it('lets a logged-in user comment without an authorName, attaching their userId', async () => {
    const post = await Post.create({ title: 'Post', content: 'content', status: 'published' });
    const user = await User.create({ username: 'johndoe', email: 'john@example.com', password: 'password123' });

    const res = await request(app)
      .post(`/api/posts/${post._id}/comments`)
      .set('Authorization', readerAuthHeader({ userId: String(user._id) }))
      .send({ content: 'Nice post!' });

    expect(res.status).toBe(201);
    expect(res.body.userId).toBe(String(user._id));
  });

  it('rejects a guest comment missing authorName with 400', async () => {
    const post = await Post.create({ title: 'Post', content: 'content', status: 'published' });

    const res = await request(app)
      .post(`/api/posts/${post._id}/comments`)
      .send({ content: 'Nice post!' });

    expect(res.status).toBe(400);
  });

  it('rejects an empty/whitespace-only content with 400', async () => {
    const post = await Post.create({ title: 'Post', content: 'content', status: 'published' });

    const res = await request(app)
      .post(`/api/posts/${post._id}/comments`)
      .send({ content: '   ', authorName: 'Guest Tran' });

    expect(res.status).toBe(400);
  });

  it('rejects commenting on a draft post with 404', async () => {
    const post = await Post.create({ title: 'Post', content: 'content', status: 'draft' });

    const res = await request(app)
      .post(`/api/posts/${post._id}/comments`)
      .send({ content: 'Nice post!', authorName: 'Guest Tran' });

    expect(res.status).toBe(404);
  });

  it('returns 404 for a malformed post id instead of a server error', async () => {
    const res = await request(app)
      .post('/api/posts/not-a-valid-id/comments')
      .send({ content: 'Nice post!', authorName: 'Guest Tran' });

    expect(res.status).toBe(404);
  });
});

describe('GET /api/posts/:id/comments', () => {
  it('only returns approved comments, oldest first', async () => {
    const post = await Post.create({ title: 'Post', content: 'content', status: 'published' });
    await Comment.create({ postId: post._id, content: 'pending one', authorName: 'A', status: 'pending' });
    await Comment.create({ postId: post._id, content: 'spam one', authorName: 'B', status: 'spam' });
    await Comment.create({ postId: post._id, content: 'first approved', authorName: 'C', status: 'approved' });
    await Comment.create({ postId: post._id, content: 'second approved', authorName: 'D', status: 'approved' });

    const res = await request(app).get(`/api/posts/${post._id}/comments`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body.map((c) => c.content)).toEqual(['first approved', 'second approved']);
  });

  it('returns 404 for a malformed post id instead of a server error', async () => {
    const res = await request(app).get('/api/posts/not-a-valid-id/comments');
    expect(res.status).toBe(404);
  });
});

describe('GET /api/admin/comments', () => {
  it('rejects the request without an admin token', async () => {
    const res = await request(app).get('/api/admin/comments');
    expect(res.status).toBe(401);
  });

  it('returns comments of every status', async () => {
    const post = await Post.create({ title: 'Post', content: 'content', status: 'published' });
    await Comment.create({ postId: post._id, content: 'a', authorName: 'A', status: 'pending' });
    await Comment.create({ postId: post._id, content: 'b', authorName: 'B', status: 'approved' });

    const res = await request(app)
      .get('/api/admin/comments')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(200);
    expect(res.body.comments).toHaveLength(2);
  });

  it('filters by status', async () => {
    const post = await Post.create({ title: 'Post', content: 'content', status: 'published' });
    await Comment.create({ postId: post._id, content: 'a', authorName: 'A', status: 'pending' });
    await Comment.create({ postId: post._id, content: 'b', authorName: 'B', status: 'approved' });

    const res = await request(app)
      .get('/api/admin/comments')
      .set('Authorization', adminAuthHeader())
      .query({ status: 'pending' });

    expect(res.status).toBe(200);
    expect(res.body.comments).toHaveLength(1);
    expect(res.body.comments[0].content).toBe('a');
  });
});

describe('GET /api/admin/comments/:id', () => {
  it('returns a comment with its post and user populated', async () => {
    const post = await Post.create({ title: 'Post', content: 'content', status: 'published' });
    const comment = await Comment.create({ postId: post._id, content: 'a', authorName: 'A', status: 'pending' });

    const res = await request(app)
      .get(`/api/admin/comments/${comment._id}`)
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(200);
    expect(res.body.postId.title).toBe('Post');
  });

  it('returns 404 when the comment does not exist', async () => {
    const res = await request(app)
      .get('/api/admin/comments/507f1f77bcf86cd799439011')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/admin/comments/:id', () => {
  it('approves a pending comment', async () => {
    const post = await Post.create({ title: 'Post', content: 'content', status: 'published' });
    const comment = await Comment.create({ postId: post._id, content: 'a', authorName: 'A', status: 'pending' });

    const res = await request(app)
      .patch(`/api/admin/comments/${comment._id}`)
      .set('Authorization', adminAuthHeader())
      .send({ status: 'approved' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('approved');
  });

  it('restores an approved comment back to pending', async () => {
    const post = await Post.create({ title: 'Post', content: 'content', status: 'published' });
    const comment = await Comment.create({ postId: post._id, content: 'a', authorName: 'A', status: 'approved' });

    const res = await request(app)
      .patch(`/api/admin/comments/${comment._id}`)
      .set('Authorization', adminAuthHeader())
      .send({ status: 'pending' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('pending');
  });

  it('rejects an invalid status with 400', async () => {
    const post = await Post.create({ title: 'Post', content: 'content', status: 'published' });
    const comment = await Comment.create({ postId: post._id, content: 'a', authorName: 'A', status: 'pending' });

    const res = await request(app)
      .patch(`/api/admin/comments/${comment._id}`)
      .set('Authorization', adminAuthHeader())
      .send({ status: 'not-a-real-status' });

    expect(res.status).toBe(400);
  });

  it('returns 404 when the comment does not exist', async () => {
    const res = await request(app)
      .patch('/api/admin/comments/507f1f77bcf86cd799439011')
      .set('Authorization', adminAuthHeader())
      .send({ status: 'approved' });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/admin/comments/:id', () => {
  it('deletes an existing comment', async () => {
    const post = await Post.create({ title: 'Post', content: 'content', status: 'published' });
    const comment = await Comment.create({ postId: post._id, content: 'a', authorName: 'A', status: 'pending' });

    const res = await request(app)
      .delete(`/api/admin/comments/${comment._id}`)
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(200);
    expect(await Comment.findById(comment._id)).toBeNull();
  });

  it('returns 404 when the comment does not exist', async () => {
    const res = await request(app)
      .delete('/api/admin/comments/507f1f77bcf86cd799439011')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(404);
  });
});
