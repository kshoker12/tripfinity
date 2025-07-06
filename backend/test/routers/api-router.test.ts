import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { expect } from "chai";
import sinon from "sinon";
import { StatusCodes } from "http-status-codes";
import dotenv from "dotenv";
import express from "express";
import User from "../../src/models/User";
import APIRouter from "../../src/routers/APIRouter";
import { AuthUserInfo } from "../../src/utils/types";
import jwt from "jsonwebtoken";
import 'mocha';

dotenv.config();

describe("APIRouter", function() {
  this.timeout(30000);

  let mongoServer: MongoMemoryServer;
  let app: express.Application;
  let accessToken: string;
  let userId: string;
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

  describe("getDatabaseHealth", () => {
    it("should return OK status when database is connected", async () => {
      // Ensure connection state is connected
      const origReadyState = mongoose.connection.readyState;
      Object.defineProperty(mongoose.connection, 'readyState', {
        value: mongoose.ConnectionStates.connected,
        writable: true
      });

      const response = await request(app)
        .get("/api/db-heath")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200);
      
      expect(response.body).to.have.property("status", "OK");
      
      // Restore original state
      Object.defineProperty(mongoose.connection, 'readyState', {
        value: origReadyState,
        writable: true
      });
    });

    it("should return Error status when database is not connected", async () => {
      // Mock disconnected state
      const origReadyState = mongoose.connection.readyState;
      Object.defineProperty(mongoose.connection, 'readyState', {
        value: mongoose.ConnectionStates.disconnected,
        writable: true
      });

      const response = await request(app)
        .get("/api/db-heath")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200);
      
      expect(response.body).to.have.property("status", "Error");
      
      // Restore original state
      Object.defineProperty(mongoose.connection, 'readyState', {
        value: origReadyState,
        writable: true
      });
    });
  });

  describe("getUserProfile Error Handling", () => {
    it("should handle database errors when fetching user profile", async () => {
      // Create a valid token
      const validToken = jwt.sign({ 
        id: userId, 
        username: "testuser" 
      } as AuthUserInfo, TEST_SECRET);
      
      // Stub console.error to prevent error output
      const consoleErrorStub = sandbox.stub(console, "error");
      
      // Stub User.findById to throw an error
      const findByIdStub = sandbox.stub(User, "findById").throws(new Error("Database connection error"));
      
      const response = await request(app)
        .get("/api/user-profile")
        .set("Authorization", `Bearer ${validToken}`)
        .expect(StatusCodes.INTERNAL_SERVER_ERROR);
      
      expect(response.body).to.have.property("error");
      expect(response.body.error).to.equal("Database connection error");
      
      // Verify the stubs were called
      expect(findByIdStub.calledOnce).to.be.true;
      expect(consoleErrorStub.calledOnce).to.be.true;
    });

    it("should handle malformed token in authorization header", async () => {
      const response = await request(app)
        .get("/api/user-profile")
        .set("Authorization", "malformed_token_without_bearer")
        .expect(StatusCodes.UNAUTHORIZED);
      
      expect(response.body).to.have.property("error");
      expect(response.body.error).to.include("Please log in");
    });

    it("should handle verify errors when token algorithm is invalid", async () => {
      // Mock jwt.verify to throw a specific error
      const invalidAlgorithmToken = "invalid.algorithm.token";
      
      const response = await request(app)
        .get("/api/user-profile")
        .set("Authorization", `Bearer ${invalidAlgorithmToken}`)
        .expect(StatusCodes.UNAUTHORIZED);
      
      expect(response.body).to.have.property("message");
      expect(response.body.message).to.include("Invalid token");
    });
  });

  describe("getUserProfile", () => {
    it("should return user profile when valid token is provided", async () => {
      const response = await request(app)
        .get("/api/user-profile")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200);
      
      expect(response.body).to.have.property("username", "testuser");
      expect(response.body).to.have.property("firstName", "Test");
      expect(response.body).to.have.property("lastName", "User");
      expect(response.body).to.have.property("email", "test@example.com");
    });

    it("should return 404 when user is not found", async () => {
      // Create a token with a non-existent userId
      const nonExistentId = new mongoose.Types.ObjectId().toString();
      const tokenWithNonExistentId = jwt.sign({ 
        id: nonExistentId, 
        username: "nonexistentuser" 
      } as AuthUserInfo, TEST_SECRET);
      
      const findByIdStub = sandbox.stub(User, "findById").returns({
        select: sandbox.stub().returnsThis(),
        populate: sandbox.stub().returnsThis(),
        exec: sandbox.stub().resolves(null)
      } as any);
      
      const response = await request(app)
        .get("/api/user-profile")
        .set("Authorization", `Bearer ${tokenWithNonExistentId}`)
        .expect(StatusCodes.NOT_FOUND);
      
      expect(response.body).to.have.property("error");
      expect(response.body.error).to.equal("No such user exists.");
      
      // Verify the stub was called with the right ID
      expect(findByIdStub.calledWith(nonExistentId)).to.be.true;
    });
  });

  describe("verifyToken middleware", () => {
    it("should return 401 when no token is provided", async () => {
      const response = await request(app)
        .get("/api/user-profile")
        .expect(StatusCodes.UNAUTHORIZED);
      
      expect(response.body).to.have.property("error");
      expect(response.body.error).to.equal("Please log in to access this resource");
    });
  });
});
