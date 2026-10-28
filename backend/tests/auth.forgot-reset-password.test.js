jest.mock('../src/utils/mailer');

const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/user.model');
const { sendResetPasswordEmail } = require('../src/utils/mailer');

beforeEach(() => {
  sendResetPasswordEmail.mockReset();
  sendResetPasswordEmail.mockResolvedValue(undefined);
});

async function extractResetToken() {
  const resetLink = sendResetPasswordEmail.mock.calls[0][1];
  return resetLink.split('/').pop();
}

describe('POST /api/auth/forgot-password', () => {
  it('sends a reset email and stores a token hash when the email exists', async () => {
    await User.create({ username: 'johndoe', email: 'john@example.com', password: 'password123' });

    const res = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'john@example.com' });

    expect(res.status).toBe(200);
    expect(sendResetPasswordEmail).toHaveBeenCalledTimes(1);

    const user = await User.findOne({ username: 'johndoe' });
    expect(user.resetPasswordTokenHash).not.toBeNull();
  });

  it('returns the same generic response when the email does not exist, without sending an email', async () => {
    const existingRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'unknown@example.com' });

    await User.create({ username: 'johndoe', email: 'john@example.com', password: 'password123' });
    const knownRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'john@example.com' });

    expect(existingRes.status).toBe(knownRes.status);
    expect(existingRes.body).toEqual(knownRes.body);
    expect(sendResetPasswordEmail).toHaveBeenCalledTimes(1);
  });

  it('still returns the generic response if sending the email fails', async () => {
    await User.create({ username: 'johndoe', email: 'john@example.com', password: 'password123' });
    sendResetPasswordEmail.mockRejectedValue(new Error('SMTP down'));

    const res = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'john@example.com' });

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/reset link has been sent/i);
  });
});

describe('POST /api/auth/reset-password', () => {
  it('resets the password with a valid token and consumes it', async () => {
    await User.create({ username: 'johndoe', email: 'john@example.com', password: 'oldpassword' });
    await request(app).post('/api/auth/forgot-password').send({ email: 'john@example.com' });
    const token = await extractResetToken();

    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token, newPassword: 'newpassword' });

    expect(res.status).toBe(200);

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'johndoe', password: 'newpassword' });
    expect(loginRes.status).toBe(200);

    const user = await User.findOne({ username: 'johndoe' });
    expect(user.resetPasswordTokenHash).toBeNull();
    expect(user.resetPasswordExpires).toBeNull();
  });

  it('rejects an unknown token with 400', async () => {
    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: 'not-a-real-token', newPassword: 'newpassword' });

    expect(res.status).toBe(400);
  });

  it('rejects an expired token with 400', async () => {
    await User.create({ username: 'johndoe', email: 'john@example.com', password: 'oldpassword' });
    await request(app).post('/api/auth/forgot-password').send({ email: 'john@example.com' });
    const token = await extractResetToken();

    await User.updateOne({ username: 'johndoe' }, { resetPasswordExpires: Date.now() - 1000 });

    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token, newPassword: 'newpassword' });

    expect(res.status).toBe(400);
  });

  it('rejects reusing an already-consumed token with 400', async () => {
    await User.create({ username: 'johndoe', email: 'john@example.com', password: 'oldpassword' });
    await request(app).post('/api/auth/forgot-password').send({ email: 'john@example.com' });
    const token = await extractResetToken();

    await request(app).post('/api/auth/reset-password').send({ token, newPassword: 'newpassword' });
    const secondRes = await request(app)
      .post('/api/auth/reset-password')
      .send({ token, newPassword: 'anotherpassword' });

    expect(secondRes.status).toBe(400);
  });

  it('rejects a missing token or newPassword with 400', async () => {
    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ newPassword: 'newpassword' });

    expect(res.status).toBe(400);
  });
});
