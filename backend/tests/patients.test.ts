import request from 'supertest';
import app from '../src/app';

describe('Patients auth protection', () => {
  it('requires auth for patient list', async () => {
    const res = await request(app).get('/api/patients');
    expect(res.status).toBe(401);
  });
});
