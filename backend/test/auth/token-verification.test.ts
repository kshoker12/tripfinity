import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { assert, expect } from "chai";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import dotenv from "dotenv";
import express from "express";
import User from "../../src/models/User";
import APIRouter from "../../src/routers/APIRouter";
import { AuthUserInfo } from "../../src/utils/types";
import 'mocha';

dotenv.config();

describe("Token Verification Middleware", function() {
  this.timeout(30000);

  let mongoServer: MongoMemoryServer;
  let app: express.Application;
  let accessToken: string;
  let userId: string;
  const TEST_SECRET = "test-secret-key";

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    console.log('Test MongoDB URI:', uri);
    await mongoose.connect(uri);
    
    process.env.ACCESS_TOKEN_SECRET = TEST_SECRET;
    
    app = express();
    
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
  });
  
  after(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  describe("Protected Routes Access", () => {
    it("should allow access to protected routes with valid token", async () => {
      const response = await request(app)
        .get("/api/user-profile")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200);
      
      // Verify the response contains user data
      expect(response.body).to.have.property("username", "testuser");
      expect(response.body).to.have.property("_id", userId);
    });

    it("should reject access to protected routes without a token", async () => {
      const response = await request(app)
        .get("/api/user-profile")
        .expect(StatusCodes.UNAUTHORIZED);
      
      // Verify the response contains an error message
      expect(response.body).to.have.property("error");
      expect(response.body.error).to.include("Please log in");
    });

    it("should reject access with malformed token", async () => {
      const response = await request(app)
        .get("/api/user-profile")
        .set("Authorization", "Bearer malformed.token.here")
        .expect(StatusCodes.UNAUTHORIZED);
      
      expect(response.body).to.have.property("message");
      expect(response.body.message).to.include("Invalid token");
    });

    it("should reject access with invalid signature", async () => {
      const invalidToken = jwt.sign(
        { id: userId, username: "testuser" } as AuthUserInfo,
        "different-secret"
      );
      
      const response = await request(app)
        .get("/api/user-profile")
        .set("Authorization", `Bearer ${invalidToken}`)
        .expect(StatusCodes.UNAUTHORIZED);
      
      expect(response.body).to.have.property("message");
      expect(response.body.message).to.include("Invalid token");
    });

    it("should reject access with expired token", async () => {
      const expiredToken = jwt.sign(
        { id: userId, username: "testuser" } as AuthUserInfo,
        TEST_SECRET,
        { expiresIn: "1ms" } 
      );
      
      // Wait a moment to ensure the token expires
      await new Promise(resolve => setTimeout(resolve, 10));
      
      // Try accessing a protected route with an expired token
      const response = await request(app)
        .get("/api/user-profile")
        .set("Authorization", `Bearer ${expiredToken}`)
        .expect(StatusCodes.UNAUTHORIZED);
      
      expect(response.body).to.have.property("message");
      expect(response.body.message).to.include("Invalid token");
    });
  });

  describe("Token Data Verification", () => {
    it("should attach user info to request for downstream handlers", async () => {
      // Since we can't modify your app directly, we'll use user profile as a proxy
      // as it uses the userInfo from the request
      const response = await request(app)
        .get("/api/user-profile")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200);
      
      // If we get a successful response with user data, the token verification worked
      // and attached the user info to the request
      expect(response.body).to.exist;
      expect(response.body).to.have.property("username", "testuser");
    });

    it("should reject tokens with invalid user IDs", async () => {
      const nonExistentToken = jwt.sign(
        { id: "507f1f77bcf86cd799439011", username: "nonexistent" } as AuthUserInfo,
        TEST_SECRET
      );
      
      // Try accessing a protected route that uses the user info
      const response = await request(app)
        .get("/api/user-profile") 
        .set("Authorization", `Bearer ${nonExistentToken}`)
        .expect(StatusCodes.NOT_FOUND);
      
      expect(response.body).to.have.property("error");
      expect(response.body.error).to.include("No such user exists");
    });
  });
});
