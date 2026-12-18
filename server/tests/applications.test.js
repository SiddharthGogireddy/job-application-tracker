const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const createApp = require('../src/app');
const Application = require('../src/models/Application');

let mongo;
const app = createApp();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterEach(async () => {
  await Application.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

const sample = { company: 'Frigga Cloud', role: 'Software Developer Intern', status: 'applied' };

describe('POST /api/applications', () => {
  it('creates an application and saves it to the database', async () => {
    const res = await request(app).post('/api/applications').send(sample);
    expect(res.status).toBe(201);
    expect(res.body.company).toBe('Frigga Cloud');
    expect(await Application.countDocuments()).toBe(1);
  });

  it('rejects a missing company and role', async () => {
    const res = await request(app).post('/api/applications').send({ status: 'applied' });
    expect(res.status).toBe(400);
    expect(res.body.details).toHaveProperty('company');
    expect(res.body.details).toHaveProperty('role');
  });

  it('rejects an unknown status', async () => {
    const res = await request(app).post('/api/applications').send({ ...sample, status: 'ghosted' });
    expect(res.status).toBe(400);
    expect(res.body.details).toHaveProperty('status');
  });

  it('rejects a job URL that is not http(s)', async () => {
    const res = await request(app).post('/api/applications').send({ ...sample, jobUrl: 'ftp://x' });
    expect(res.status).toBe(400);
    expect(res.body.details).toHaveProperty('jobUrl');
  });

  it('rejects a follow-up date before the applied date', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...sample, appliedDate: '2026-12-10', followUpDate: '2026-12-01' });
    expect(res.status).toBe(400);
    expect(res.body.details).toHaveProperty('followUpDate');
  });

  it('rejects year 26 in date fields', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...sample, appliedDate: '0026-12-18', followUpDate: '0026-12-19' });
    expect(res.status).toBe(400);
    expect(res.body.details).toHaveProperty('appliedDate');
    expect(res.body.details).toHaveProperty('followUpDate');
  });

  it('ignores fields the client is not allowed to set', async () => {
    const res = await request(app).post('/api/applications').send({ ...sample, _id: 'hack', isAdmin: true });
    expect(res.status).toBe(201);
    expect(res.body.isAdmin).toBeUndefined();
  });

  it('returns 400 for invalid JSON', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set('Content-Type', 'application/json')
      .send('{bad json');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/applications', () => {
  beforeEach(async () => {
    await Application.create([
      { company: 'Acme', role: 'Backend Intern', status: 'applied' },
      { company: 'Globex', role: 'Frontend Intern', status: 'interview' },
      { company: 'Initech', role: 'Data Intern', status: 'rejected' },
    ]);
  });

  it('lists all applications', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });

  it('filters by status', async () => {
    const res = await request(app).get('/api/applications?status=interview');
    expect(res.body).toHaveLength(1);
    expect(res.body[0].company).toBe('Globex');
  });

  it('rejects an invalid status filter', async () => {
    const res = await request(app).get('/api/applications?status=nope');
    expect(res.status).toBe(400);
  });

  it('searches company and role, case-insensitively', async () => {
    const res = await request(app).get('/api/applications?search=frontend');
    expect(res.body).toHaveLength(1);
    expect(res.body[0].company).toBe('Globex');
  });

  it('treats regex characters in search as plain text', async () => {
    const res = await request(app).get('/api/applications?search=' + encodeURIComponent('c++('));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(0);
  });

  it('returns counts per status', async () => {
    const res = await request(app).get('/api/applications/stats');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect(res.body.byStatus).toMatchObject({ applied: 1, interview: 1, rejected: 1, offer: 0 });
  });
});

describe('GET/PUT/DELETE /api/applications/:id', () => {
  it('gets, updates and deletes one application', async () => {
    const created = await Application.create(sample);
    const id = created._id.toString();

    const got = await request(app).get(`/api/applications/${id}`);
    expect(got.status).toBe(200);

    const updated = await request(app).put(`/api/applications/${id}`).send({ status: 'interview' });
    expect(updated.status).toBe(200);
    expect(updated.body.status).toBe('interview');
    expect(updated.body.company).toBe('Frigga Cloud'); // other fields untouched

    const deleted = await request(app).delete(`/api/applications/${id}`);
    expect(deleted.status).toBe(204);
    expect(await Application.findById(id)).toBeNull();
  });

  it('runs validation on update', async () => {
    const created = await Application.create(sample);
    const res = await request(app).put(`/api/applications/${created._id}`).send({ company: '' });
    expect(res.status).toBe(400);
    expect(res.body.details).toHaveProperty('company');
  });

  it('returns 404 for an id that does not exist', async () => {
    const id = new mongoose.Types.ObjectId();
    expect((await request(app).get(`/api/applications/${id}`)).status).toBe(404);
    expect((await request(app).put(`/api/applications/${id}`).send({})).status).toBe(404);
    expect((await request(app).delete(`/api/applications/${id}`)).status).toBe(404);
  });

  it('returns 400 for a malformed id', async () => {
    const res = await request(app).get('/api/applications/not-an-id');
    expect(res.status).toBe(400);
  });
});

it('returns 404 JSON for unknown routes', async () => {
  const res = await request(app).get('/api/nothing-here');
  expect(res.status).toBe(404);
  expect(res.body.error).toMatch(/not found/);
});
