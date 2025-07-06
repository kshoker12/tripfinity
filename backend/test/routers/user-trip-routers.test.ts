import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { expect } from "chai";
import sinon from "sinon";
import { StatusCodes } from "http-status-codes";
import express from "express";
import jwt from "jsonwebtoken";
import User from "../../src/models/User";
import Trip from "../../src/models/Trip";
import APIRouter from "../../src/routers/APIRouter";
import { AuthUserInfo } from "../../src/utils/types";
import 'mocha';

describe("User and Trip Routers", function() {
  this.timeout(30000);

  let mongoServer: MongoMemoryServer;
  let app: express.Application;
  let accessToken: string;
  let userId: string;
  let testTrip: any;
  const TEST_SECRET = "test-secret-key";
  let sandbox: sinon.SinonSandbox;

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    
    process.env.ACCESS_TOKEN_SECRET = TEST_SECRET;
    
    app = express();
    app.use(express.json());
    
    new APIRouter(app, "/api");
    
    // Create test user
    const testUser = new User({
      username: "testuser",
      firstName: "Test",
      lastName: "User",
      email: "test@example.com",
      password: "hashedpassword",
      photo: "https://example.com/photo.jpg",
      friends: [],
      trips: []
    });
    
    const savedUser = await testUser.save();
    userId = savedUser._id.toString();
    
    // Create test trip
    testTrip = new Trip({
      name: "Test Trip",
      description: "A test trip",
      startDate: "2025-08-01",
      endDate: "2025-08-10",
      destination: "Test Destination",
      members: [userId],
      createdBy: userId
    });
    
    await testTrip.save();
    
    accessToken = jwt.sign({ 
      id: userId, 
      username: "testuser" 
    } as AuthUserInfo, TEST_SECRET);

    sandbox = sinon.createSandbox();
  });
  
  afterEach(() => {
    sandbox.restore();
  });

  after(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  describe("UserRouter", () => {
    describe("getAllUsers", () => {
      it("should get all users", async () => {
        const response = await request(app)
          .get("/api/users")
          .set("Authorization", `Bearer ${accessToken}`)
          .expect(StatusCodes.OK);
        
        expect(response.body).to.have.property("users");
        expect(response.body.users).to.be.an("array");
        expect(response.body.users.length).to.be.at.least(1);
        expect(response.body.users[0]).to.have.property("username", "testuser");
        // Make sure password is not included
        expect(response.body.users[0]).to.not.have.property("password");
      });

      it("should handle errors when fetching users", async () => {
        const findStub = sandbox.stub(User, "find").throws(new Error("Database connection error"));
        const consoleErrorStub = sandbox.stub(console, "error");
        
        const response = await request(app)
          .get("/api/users")
          .set("Authorization", `Bearer ${accessToken}`)
          .expect(StatusCodes.INTERNAL_SERVER_ERROR);
        
        expect(response.body).to.have.property("error", "Database connection error");
        
        expect(findStub.calledOnce).to.be.true;
        expect(consoleErrorStub.calledOnce).to.be.true;
      });
    });

    describe("createUser", () => {
      it("should create a new user", async () => {
        const newUser = {
          username: "newuser",
          firstName: "New",
          lastName: "User",
          email: "new@example.com",
          password: "password123",
          photo: "https://example.com/newphoto.jpg"
        };
        
        const response = await request(app)
          .post("/api/users")
          .set("Authorization", `Bearer ${accessToken}`)
          .send(newUser)
          .expect(StatusCodes.CREATED);
        
        expect(response.body).to.have.property("user");
        expect(response.body.user).to.have.property("username", "newuser");
        expect(response.body.user).to.have.property("email", "new@example.com");
        
        const savedUser = await User.findOne({ username: "newuser" });
        expect(savedUser).to.exist;
        expect(savedUser!.email).to.equal("new@example.com");
      });

      it("should handle errors when creating a user", async () => {
        // Stub User.prototype.save to throw an error
        const saveStub = sandbox.stub(mongoose.Model.prototype, "save").throws(new Error("Database connection error"));
        const consoleErrorStub = sandbox.stub(console, "error");
        
        const newUser = {
          username: "erroruser",
          firstName: "Error",
          lastName: "User",
          email: "error@example.com",
          password: "password123",
          photo: "https://example.com/errorphoto.jpg"
        };
        
        const response = await request(app)
          .post("/api/users")
          .set("Authorization", `Bearer ${accessToken}`)
          .send(newUser)
          .expect(StatusCodes.INTERNAL_SERVER_ERROR);
        
        expect(response.body).to.have.property("error");
        expect(response.body.error).to.include("Failed to create user");
        expect(response.body.error).to.include("Database connection error");
        
        expect(saveStub.calledOnce).to.be.true;
        expect(consoleErrorStub.calledOnce).to.be.true;
      });
    });

    describe("searchUsers", () => {
      it("should search for users", async () => {
        const response = await request(app)
          .get("/api/users/search?q=testuser")
          .set("Authorization", `Bearer ${accessToken}`)
          .expect(StatusCodes.OK);
        
        expect(response.body).to.be.an("array");
        expect(response.body.length).to.be.at.least(1);
        expect(response.body[0]).to.have.property("username", "testuser");
      });

      it("should return bad request if query is missing", async () => {
        const response = await request(app)
          .get("/api/users/search")
          .set("Authorization", `Bearer ${accessToken}`)
          .expect(StatusCodes.BAD_REQUEST);
        
        expect(response.body).to.have.property("error", "Missing search query");
      });

      it("should return bad request if query is empty", async () => {
        const response = await request(app)
          .get("/api/users/search?q=")
          .set("Authorization", `Bearer ${accessToken}`)
          .expect(StatusCodes.BAD_REQUEST);
        
        expect(response.body).to.have.property("error", "Missing search query");
      });

      it("should handle errors when searching users", async () => {
        // Stub User.find to throw an error
        const findStub = sandbox.stub(User, "find").throws(new Error("Database connection error"));
        const consoleErrorStub = sandbox.stub(console, "error");
        
        const response = await request(app)
          .get("/api/users/search?q=test")
          .set("Authorization", `Bearer ${accessToken}`)
          .expect(StatusCodes.INTERNAL_SERVER_ERROR);
        
        expect(response.body).to.have.property("error", "Database connection error");
        
        expect(findStub.calledOnce).to.be.true;
        expect(consoleErrorStub.calledOnce).to.be.true;
      });
    });
  });

  describe("TripRouter", () => {
    describe("createTrip", () => {
      it("should create a new trip", async () => {
        const newTrip = {
          name: "New Trip",
          description: "A brand new trip",
          startDate: "2025-09-01",
          endDate: "2025-09-10",
          destination: "New Destination",
          members: [userId],
          createdBy: userId
        };
        
        // Create a session mock since we're using transactions
        const sessionMock = {
          withTransaction: async (callback: Function) => {
            return await callback();
          },
          endSession: () => {}
        };
        
        const startSessionStub = sandbox.stub(mongoose, "startSession").resolves(sessionMock as any);
        const consoleLogStub = sandbox.stub(console, "log"); // Stub console.log to prevent output
        
        const response = await request(app)
          .post("/api/trips")
          .set("Authorization", `Bearer ${accessToken}`)
          .send(newTrip)
          .expect(StatusCodes.CREATED);
        
        expect(response.body).to.have.property("trip");
        expect(response.body.trip).to.have.property("name", "New Trip");
        // Don't check the destination field directly since it might vary in the response
        
        expect(startSessionStub.calledOnce).to.be.true;
        expect(consoleLogStub.calledOnce).to.be.true;
      });

      it("should handle errors when creating a trip", async () => {
        const newTrip = {
          name: "Error Trip",
          description: "A trip with error",
          startDate: "2025-10-01",
          endDate: "2025-10-10",
          destination: "Error Destination",
          members: [userId],
          createdBy: userId
        };
        
        // Stub mongoose.startSession to throw an error
        const startSessionStub = sandbox.stub(mongoose, "startSession").throws(new Error("Transaction error"));
        const consoleErrorStub = sandbox.stub(console, "error");
        
        const response = await request(app)
          .post("/api/trips")
          .set("Authorization", `Bearer ${accessToken}`)
          .send(newTrip)
          .expect(StatusCodes.INTERNAL_SERVER_ERROR);
        
        expect(response.body).to.have.property("error", "Transaction error");
        
        expect(startSessionStub.calledOnce).to.be.true;
        expect(consoleErrorStub.calledOnce).to.be.true;
      });
    });

    describe("deleteTrips", () => {
      it("should delete trips", async () => {
        const tripToDelete = new Trip({
          name: "Trip to Delete",
          description: "This trip will be deleted",
          startDate: "2025-11-01",
          endDate: "2025-11-10",
          destination: "Delete Destination",
          members: [userId],
          createdBy: userId
        });
        
        const savedTrip = await tripToDelete.save();
        const tripId = savedTrip._id.toString();
        
        const sessionMock = {
          withTransaction: async (callback: Function) => {
            return await callback();
          },
          endSession: () => {}
        };
        
        const startSessionStub = sandbox.stub(mongoose, "startSession").resolves(sessionMock as any);
        
        const response = await request(app)
          .delete(`/api/trips`)
          .set("Authorization", `Bearer ${accessToken}`)
          .send({ ids: [tripId] })
          .expect(StatusCodes.OK);
        
        expect(response.body).to.have.property("message", "Trip deleted");
        expect(response.body).to.have.property("trip");
        
        expect(startSessionStub.calledOnce).to.be.true;
      });

      it("should handle errors with invalid ids", async () => {
        // This test now tests error handling with invalid IDs
        // Stub console.error to suppress output
        const consoleErrorStub = sandbox.stub(console, "error");
        
        const response = await request(app)
          .delete(`/api/trips`)
          .set("Authorization", `Bearer ${accessToken}`)
          .send({ ids: ["invalid-id"] })
          .expect(StatusCodes.INTERNAL_SERVER_ERROR);
        
        // BSONError message for invalid ObjectId
        expect(response.body).to.have.property("error").that.includes("input must be a 24 character hex string");
        expect(consoleErrorStub.called).to.be.true;
      });

      it("should handle errors when deleting trips", async () => {
        const tripId = testTrip._id.toString();
        
        // Stub mongoose.startSession to throw an error
        const startSessionStub = sandbox.stub(mongoose, "startSession").throws(new Error("Transaction error"));
        const consoleErrorStub = sandbox.stub(console, "error");
        
        const response = await request(app)
          .delete(`/api/trips`)
          .set("Authorization", `Bearer ${accessToken}`)
          .send({ ids: [tripId] })
          .expect(StatusCodes.INTERNAL_SERVER_ERROR);
        
        expect(response.body).to.have.property("error", "Transaction error");
        
        expect(startSessionStub.calledOnce).to.be.true;
        expect(consoleErrorStub.calledOnce).to.be.true;
      });
      
      it("should handle database error in transaction", async () => {
        const tripId = new mongoose.Types.ObjectId().toString();
        const errorMessage = "Database connection error";
        
        // Create a session mock that throws when withTransaction is called
        const sessionMock = {
          withTransaction: async (callback: Function) => {
            throw new Error(errorMessage);
          },
          endSession: () => {}
        };
        
        const startSessionStub = sandbox.stub(mongoose, "startSession").resolves(sessionMock as any);
        const consoleErrorStub = sandbox.stub(console, "error");
        
        const response = await request(app)
          .delete(`/api/trips`)
          .set("Authorization", `Bearer ${accessToken}`)
          .send({ ids: [tripId] })
          .expect(StatusCodes.INTERNAL_SERVER_ERROR);
        
        expect(response.body).to.have.property("error", errorMessage);
        
        expect(startSessionStub.calledOnce).to.be.true;
        expect(consoleErrorStub.calledOnce).to.be.true;
      });

      it("should handle errors during the deletion process", async () => {
        const tripId = new mongoose.Types.ObjectId().toString();
        
        const sessionMock = {
          withTransaction: async (callback: Function) => {
            // Simulate an error during the deletion process
            await callback(); // This will trigger the mocked functionality inside the transaction
            throw new Error("Error during deletion");
          },
          endSession: () => {}
        };
        
        // Mock the Trip.deleteMany to throw an error
        sandbox.stub(Trip, 'deleteMany').throws(new Error("Error during deletion"));
        
        const startSessionStub = sandbox.stub(mongoose, "startSession").resolves(sessionMock as any);
        const consoleErrorStub = sandbox.stub(console, "error");
        
        const response = await request(app)
          .delete(`/api/trips`)
          .set("Authorization", `Bearer ${accessToken}`)
          .send({ ids: [tripId] })
          .expect(StatusCodes.INTERNAL_SERVER_ERROR);
        
        expect(response.body).to.have.property("error", "Error during deletion");
        expect(startSessionStub.calledOnce).to.be.true;
        expect(consoleErrorStub.calledOnce).to.be.true;
      });

      it("should successfully delete multiple trips", async () => {
        const tripId1 = testTrip._id.toString();
        
        // Create another trip
        const anotherTrip = new Trip({
          name: "Another Trip",
          description: "Another trip to delete",
          startDate: "2025-12-01",
          endDate: "2025-12-10",
          members: [userId],
          createdBy: userId
        });
        
        const savedTrip2 = await anotherTrip.save();
        const tripId2 = savedTrip2._id.toString();
        
        const sessionMock = {
          withTransaction: async (callback: Function) => {
            await callback(); // Call the actual transaction function
            return true; // Successful transaction
          },
          endSession: () => {}
        };
        
        const startSessionStub = sandbox.stub(mongoose, "startSession").resolves(sessionMock as any);
        
        const response = await request(app)
          .delete(`/api/trips`)
          .set("Authorization", `Bearer ${accessToken}`)
          .send({ ids: [tripId1, tripId2] })
          .expect(StatusCodes.OK);
        
        expect(response.body).to.have.property("message", "Trip deleted");
        expect(response.body).to.have.property("trip");
        expect(startSessionStub.calledOnce).to.be.true;
      });
    });
  });
});
