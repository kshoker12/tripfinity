import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
// import request from "supertest";
import { assert } from "chai";
// import App from "../src/app";
import User from "../src/models/User";

// const app = new App();

describe("Users API (in-memory Mongo)", function () {
    this.timeout(60000);

    let mongoServer: MongoMemoryServer;

    before(async () => {
        mongoServer = await MongoMemoryServer.create();
        const uri = mongoServer.getUri();
        await mongoose.connect(uri);
    });

    beforeEach(async () => {
        await User.deleteMany({});
    });

    after(async () => {
        await mongoose.disconnect();
        await mongoServer.stop();
    });

    it("test1", () => {
        assert.fail("test failed");
    });

//  it('GET /api/users → empty array initially', async () => {
//     const res = await request(app).get('/api/users');
//     expect(res.status).to.equal(200);
//     expect(res.body).to.be.an('array').that.is.empty;
//   });

//   it('POST /api/users → creates a user', async () => {
//     const payload = {
//       firstname: 'Test',
//       lastname: 'User',
//       email: 'test@x.com',
//       password: 'pass',
//       trips: []
//     };

//     const post = await request(app)
//       .post('/api/users')
//       .send(payload);

//     expect(post.status).to.equal(201);
//     expect(post.body).to.include({ firstname: 'Test', email: 'test@x.com' });
//     expect(post.body).to.have.property('id');

//     const get = await request(app).get('/api/users');
//     expect(get.body).to.have.lengthOf(1);
//   });

//   it('GET /api/users/:id → gets a user by id', async () => {
//     const payload = {
//       firstname: 'Jane',
//       lastname: 'Doe',
//       email: 'jane@x.com',
//       password: 'pass',
//       trips: []
//     };
//     const post = await request(app).post('/api/users').send(payload);
//     const id = post.body.id;
//     const res = await request(app).get(`/api/users/${id}`);
//     expect(res.status).to.equal(200);
//     expect(res.body).to.include({ firstname: 'Jane', email: 'jane@x.com' });
//   });

//   it('PUT /api/users/:id → updates a user', async () => {
//     const payload = {
//       firstname: 'Old',
//       lastname: 'Name',
//       email: 'old@x.com',
//       password: 'pass',
//       trips: []
//     };
//     const post = await request(app).post('/api/users').send(payload);
//     const id = post.body.id;
//     const update = { firstname: 'New', lastname: 'Name' };
//     const put = await request(app).put(`/api/users/${id}`).send(update);
//     expect(put.status).to.equal(200);
//     expect(put.body).to.include({ firstname: 'New', lastname: 'Name' });
//   });

//   it('DELETE /api/users/:id → deletes a user', async () => {
//     const payload = {
//       firstname: 'Delete',
//       lastname: 'Me',
//       email: 'delete@x.com',
//       password: 'pass',
//       trips: []
//     };
//     const post = await request(app).post('/api/users').send(payload);
//     const id = post.body.id;
//     const del = await request(app).delete(`/api/users/${id}`);
//     expect(del.status).to.equal(204);

//     const get = await request(app).get('/api/users');
//     expect(get.body).to.be.an('array').that.is.empty;
//   });
});
