const request = require('supertest');
const app = require('../app');
const pool = require('../db');

describe('Auth endpoints', () => {

  beforeAll(async () => {
    await pool.query('DELETE FROM users WHERE email = $1', ['test@test.com']);
  });

  afterAll(async () => {
  await pool.query('DELETE FROM users WHERE email = $1', ['bugtest@test.com']);
  });
  test('POST /auth/register — should create a new user', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ name: 'Test User', email: 'test@test.com', password: 'password123' });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('email', 'test@test.com');
  });

  test('POST /auth/login — should return a token', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'test@test.com', password: 'password123' });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  test('POST /auth/login — wrong password should fail', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'test@test.com', password: 'wrongpassword' });

    expect(res.statusCode).toBe(401);
  });

});