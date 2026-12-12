const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test_secret';

const app = require('../src/app');

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// helper to create a user and get a token
const signup = async (email = 'test@example.com') => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test User', email, password: 'secret123' });
  return res.body.token;
};

describe('Auth', () => {
  it('registers a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'test@example.com', password: 'secret123' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('test@example.com');
  });

  it('does not store the password in plain text', async () => {
    await signup();
    const User = require('../src/models/User');
    const user = await User.findOne({ email: 'test@example.com' });
    expect(user.password).not.toBe('secret123');
  });

  it('rejects a duplicate email', async () => {
    await signup();
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Other', email: 'test@example.com', password: 'secret123' });
    expect(res.status).toBe(409);
  });

  it('rejects a short password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'a@b.com', password: '123' });
    expect(res.status).toBe(400);
  });

  it('logs in with correct details and fails with wrong password', async () => {
    await signup();

    const ok = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'secret123' });
    expect(ok.status).toBe(200);

    const bad = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'wrongpass' });
    expect(bad.status).toBe(401);
  });
});

describe('Applications', () => {
  it('blocks requests without a token', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
  });

  it('creates and lists applications', async () => {
    const token = await signup();

    const created = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({ company: 'Google', role: 'SDE Intern' });
    expect(created.status).toBe(201);
    expect(created.body.status).toBe('Applied');

    const list = await request(app)
      .get('/api/applications')
      .set('Authorization', `Bearer ${token}`);
    expect(list.body).toHaveLength(1);
  });

  it('validates required fields and status', async () => {
    const token = await signup();

    const noCompany = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'Dev' });
    expect(noCompany.status).toBe(400);

    const badStatus = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({ company: 'X', role: 'Dev', status: 'Maybe' });
    expect(badStatus.status).toBe(400);
  });

  it('filters by status and searches by company', async () => {
    const token = await signup();
    const auth = { Authorization: `Bearer ${token}` };

    await request(app).post('/api/applications').set(auth).send({ company: 'Google', role: 'Dev' });
    await request(app)
      .post('/api/applications')
      .set(auth)
      .send({ company: 'Amazon', role: 'Dev', status: 'Interview' });

    const byStatus = await request(app).get('/api/applications?status=Interview').set(auth);
    expect(byStatus.body).toHaveLength(1);
    expect(byStatus.body[0].company).toBe('Amazon');

    const bySearch = await request(app).get('/api/applications?search=goog').set(auth);
    expect(bySearch.body).toHaveLength(1);
    expect(bySearch.body[0].company).toBe('Google');
  });

  it('ignores a non-string search query', async () => {
    const token = await signup();
    const auth = { Authorization: `Bearer ${token}` };
    await request(app).post('/api/applications').set(auth).send({ company: 'Google', role: 'Dev' });
    await request(app).post('/api/applications').set(auth).send({ company: 'Amazon', role: 'Dev' });

    const res = await request(app).get('/api/applications?search=goo&search=ama').set(auth);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('rejects null and empty application dates on create and update', async () => {
    const token = await signup();
    const auth = { Authorization: `Bearer ${token}` };

    for (const dateApplied of [null, '']) {
      const create = await request(app)
        .post('/api/applications')
        .set(auth)
        .send({ company: 'Google', role: 'Dev', dateApplied });
      expect(create.status).toBe(400);
    }

    const created = await request(app)
      .post('/api/applications')
      .set(auth)
      .send({ company: 'Google', role: 'Dev' });
    expect(created.status).toBe(201);
    expect(created.body.dateApplied).toBeTruthy();

    for (const dateApplied of [null, '']) {
      const update = await request(app)
        .put(`/api/applications/${created.body._id}`)
        .set(auth)
        .send({ dateApplied });
      expect(update.status).toBe(400);
    }
  });

  it('falls back to newest-first for inherited sort keys', async () => {
    const token = await signup();
    const auth = { Authorization: `Bearer ${token}` };
    await request(app)
      .post('/api/applications')
      .set(auth)
      .send({ company: 'Older', role: 'Dev', dateApplied: '2025-01-01' });
    await request(app)
      .post('/api/applications')
      .set(auth)
      .send({ company: 'Newer', role: 'Dev', dateApplied: '2025-01-02' });

    const res = await request(app).get('/api/applications?sort=constructor').set(auth);
    expect(res.body.map((application) => application.company)).toEqual(['Newer', 'Older']);
  });

  it('sorts applications by date or company while preserving search and status filters', async () => {
    const token = await signup();
    const auth = { Authorization: `Bearer ${token}` };
    const applications = [
      { company: 'Microsoft', role: 'Developer', status: 'Interview', dateApplied: '2025-01-03' },
      { company: 'Amazon', role: 'Developer', status: 'Applied', dateApplied: '2025-01-01' },
      { company: 'Google', role: 'Developer', status: 'Interview', dateApplied: '2025-01-02' },
    ];

    for (const application of applications) {
      await request(app).post('/api/applications').set(auth).send(application);
    }

    const newest = await request(app).get('/api/applications?sort=newest').set(auth);
    expect(newest.body.map((application) => application.company)).toEqual([
      'Microsoft',
      'Google',
      'Amazon',
    ]);

    const oldest = await request(app).get('/api/applications?sort=oldest').set(auth);
    expect(oldest.body.map((application) => application.company)).toEqual([
      'Amazon',
      'Google',
      'Microsoft',
    ]);

    const company = await request(app).get('/api/applications?sort=company').set(auth);
    expect(company.body.map((application) => application.company)).toEqual([
      'Amazon',
      'Google',
      'Microsoft',
    ]);

    const filtered = await request(app)
      .get('/api/applications?search=Developer&status=Interview&sort=oldest')
      .set(auth);
    expect(filtered.body.map((application) => application.company)).toEqual(['Google', 'Microsoft']);
  });

  it('updates and deletes an application', async () => {
    const token = await signup();
    const auth = { Authorization: `Bearer ${token}` };

    const created = await request(app)
      .post('/api/applications')
      .set(auth)
      .send({ company: 'Google', role: 'Dev' });
    const id = created.body._id;

    const updated = await request(app)
      .put(`/api/applications/${id}`)
      .set(auth)
      .send({ status: 'Offer' });
    expect(updated.status).toBe(200);
    expect(updated.body.status).toBe('Offer');

    const deleted = await request(app).delete(`/api/applications/${id}`).set(auth);
    expect(deleted.status).toBe(200);

    const again = await request(app).get(`/api/applications/${id}`).set(auth);
    expect(again.status).toBe(404);
  });

  it('does not let one user touch another user\'s application', async () => {
    const tokenA = await signup('a@example.com');
    const tokenB = await signup('b@example.com');

    const created = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ company: 'Google', role: 'Dev' });

    const res = await request(app)
      .get(`/api/applications/${created.body._id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(res.status).toBe(404);
  });

  it('returns 400 for an invalid id', async () => {
    const token = await signup();
    const res = await request(app)
      .get('/api/applications/not-an-id')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
  });

  it('returns counts per status', async () => {
    const token = await signup();
    const auth = { Authorization: `Bearer ${token}` };

    await request(app).post('/api/applications').set(auth).send({ company: 'A', role: 'Dev' });
    await request(app)
      .post('/api/applications')
      .set(auth)
      .send({ company: 'B', role: 'Dev', status: 'Rejected' });

    const res = await request(app).get('/api/applications/stats').set(auth);
    expect(res.body).toEqual({ total: 2, Applied: 1, Interview: 0, Offer: 0, Rejected: 1 });
  });
});
