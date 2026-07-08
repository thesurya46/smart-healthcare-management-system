import request from 'supertest';
import app from '../src/app';

describe('Auth route basic validation', () => {
  it('rejects invalid login payload', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'bad' });
    expect(res.status).toBe(422);
  });
});
