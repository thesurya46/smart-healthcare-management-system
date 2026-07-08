import request from 'supertest';
import app from '../src/app';

describe('Doctors auth protection', () => {
  it('requires auth for doctor list', async () => {
    const res = await request(app).get('/api/doctors');
    expect(res.status).toBe(401);
  });
});
