import request from 'supertest';
import app from '../src/app';

describe('Appointments auth protection', () => {
  it('requires auth for appointments', async () => {
    const res = await request(app).get('/api/appointments');
    expect(res.status).toBe(401);
  });
});
