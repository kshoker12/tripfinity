// backend/test/socket.test.js
const { expect }            = require('chai');
const request               = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose              = require('mongoose');
const { createServer }      = require('http');
const socketIo              = require('socket.io');
const Client                = require('socket.io-client');

const createApp = require('../src/app');

describe('Socket.IO trip-room integration', function() {
  this.timeout(20000);

  let mongoSrv, uri;
  let httpServer, io, app, clientSocket, api;

  before(async () => {
    // 1) In-memory Mongo
    mongoSrv = await MongoMemoryServer.create();
    uri      = mongoSrv.getUri();
    process.env.MONGODB_URI = uri;
    await mongoose.connect(uri);

    // 2) HTTP + real Socket.IO server
    httpServer = createServer();
    io         = socketIo(httpServer, { cors: { origin: '*' } });

    // **HERE**: register joinTrip/leaveTrip handlers
    io.on('connection', (socket) => {
      socket.on('joinTrip', (tripId) => socket.join(tripId));
      socket.on('leaveTrip', (tripId) => socket.leave(tripId));
    });

    // 3) Mount express routes with that io
    app = createApp(io);
    httpServer.on('request', app);

    // 4) Start listening
    await new Promise(resolve => httpServer.listen(0, resolve));
    const port = httpServer.address().port;

    api          = request(`http://localhost:${port}`);
    clientSocket = Client(`http://localhost:${port}`, {
      transports: ['websocket'],
      forceNew:   true,
    });
  });

  after(async () => {
    if (clientSocket.connected) clientSocket.disconnect();
    await mongoose.disconnect();
    await mongoSrv.stop();
    await new Promise(resolve => httpServer.close(resolve));
  });

  it('should receive user:added in the correct trip room', (done) => {
    const tripId = new mongoose.Types.ObjectId().toHexString();

    // 1) Prepare listener
    clientSocket.on('user:added', (user) => {
      try {
        expect(user).to.include({ firstname: 'Alice', lastname: 'Doe' });
        done();
      } catch (err) {
        done(err);
      }
    });

    // 2) Wait for connect → join room → POST
    clientSocket.on('connect', () => {
      clientSocket.emit('joinTrip', tripId);

      api.post('/api/users')
        .send({
          firstname: 'Alice',
          lastname:  'Doe',
          email:     'alice@x.com',
          password:  'pw',
          trips:     [tripId], 
        })
        .expect(201)
        .end((err) => {
          if (err) return done(err);
          // Now the server will emit into the joined room
        });
    });
  });
});