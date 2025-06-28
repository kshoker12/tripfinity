// backend/test/users.test.js
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose             = require('mongoose');
const request              = require('supertest');
const { expect }           = require('chai');

const createApp = require('../src/app');
const dummyIo   = { emit: () => {} };    // a no-op io
const app       = createApp(dummyIo);
const User = require('../src/models/User');

describe('Users API (in-memory Mongo)', function() {
  this.timeout(60000); // allow time for memory-server startup

  let mongoServer;

  before(async () => {
    // 1) Start in-memory MongoDB
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    console.log('🧪  Test MongoDB URI:', uri);

    // 2) Connect mongoose to it
    await mongoose.connect(uri);
  });

  beforeEach(async () => {
    // 3) Clear out users between tests
    await User.deleteMany({});
  });

  after(async () => {
    // 4) Disconnect & stop the server
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it('GET /api/users → empty array initially', async () => {
    const res = await request(app).get('/api/users');
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array').that.is.empty;
  });

  it('POST /api/users → creates a user', async () => {
    const payload = {
      firstname: 'Test',
      lastname:  'User',
      email:     'test@x.com',
      password:  'pass',
      trips:     []
    };

    const post = await request(app)
      .post('/api/users')
      .send(payload);

    expect(post.status).to.equal(201);
    expect(post.body).to.include({ firstname: 'Test', email: 'test@x.com' });
    expect(post.body).to.have.property('id');

    const get = await request(app).get('/api/users');
    expect(get.body).to.have.lengthOf(1);
  });
});