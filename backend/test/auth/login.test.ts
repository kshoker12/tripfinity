import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { expect } from "chai";
import { StatusCodes } from "http-status-codes";
import express from "express";
import bcrypt from "bcryptjs";
import User from "../../src/models/User";
import APIRouter from "../../src/routers/APIRouter";
import 'mocha';

describe("User Login", function() {
  this.timeout(30000);

  let mongoServer: MongoMemoryServer;
  let app: express.Application;
  const testPassword = "securepassword123";
  let hashedPassword: string;

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    console.log('Test MongoDB URI:', uri);
    await mongoose.connect(uri);
    
    process.env.ACCESS_TOKEN_SECRET = "test-secret-key";
    
    app = express();
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    
    new APIRouter(app, "/api");
    
    hashedPassword = await bcrypt.hash(testPassword, 10);
  });
  
  beforeEach(async () => {
    await User.deleteMany({});
    
    await User.create({
      username: "testuser",
      firstName: "Test",
      lastName: "User",
      email: "test@example.com",
      password: hashedPassword,
      photo: "https://example.com/photo.jpg",
      friends: [],
      trips: []
    });
  });
  
  after(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("should login a user with correct credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com",
        password: testPassword
      })
      .expect(StatusCodes.OK);
    
    expect(response.body).to.have.property("user");
    expect(response.body).to.have.property("token");
    expect(response.body.user).to.equal("testuser");
    
    expect(response.body.token).to.be.a('string');
    expect(response.body.token.split('.')).to.have.lengthOf(3);
  });

  it("should reject login with incorrect password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com",
        password: "wrongpassword"
      })
      .expect(StatusCodes.UNAUTHORIZED);
    
    expect(response.body).to.have.property("error");
    expect(response.body.error).to.include("Invalid email or password");
  });

  it("should reject login with non-existent email", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "nonexistent@example.com",
        password: testPassword
      })
      .expect(StatusCodes.UNAUTHORIZED);
    
    expect(response.body).to.have.property("error");
    expect(response.body.error).to.include("Invalid email or password");
  });

  it("should reject login with missing email", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        password: testPassword
      })
      .expect(StatusCodes.BAD_REQUEST);
    
    expect(response.body).to.have.property("error");
    expect(response.body.error).to.include("missing email");
  });

  it("should reject login with missing password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com"
      })
      .expect(StatusCodes.BAD_REQUEST);
    
    expect(response.body).to.have.property("error");
    expect(response.body.error).to.include("missing email or password");
  });
  
  it("should handle case-sensitive emails", async () => {
    // Create another user with different email case
    await User.create({
      username: "testuser2",
      firstName: "Test",
      lastName: "User2",
      email: "Test@Example.com",
      password: hashedPassword,
      photo: "https://example.com/photo2.jpg",
      friends: [],
      trips: []
    });
    
    // Login should still work with the correct email case
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com",
        password: testPassword
      })
      .expect(StatusCodes.OK);
    
    expect(response.body.user).to.equal("testuser");
  });

  it("should handle multiple login attempts for the same user", async () => {
    // First login
    const response1 = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com",
        password: testPassword
      })
      .expect(StatusCodes.OK);
    
    const token1 = response1.body.token;
    
    // Second login
    const response2 = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com",
        password: testPassword
      })
      .expect(StatusCodes.OK);
    
    const token2 = response2.body.token;
    
    // Both tokens should be valid JWT tokens
    expect(token1.split('.')).to.have.lengthOf(3);
    expect(token2.split('.')).to.have.lengthOf(3);
    
    // Both tokens should be usable for authentication
    // Test that we can access a protected route with both tokens
    await request(app)
      .get("/api/user-profile")
      .set("Authorization", `Bearer ${token1}`)
      .expect(StatusCodes.OK);
      
    await request(app)
      .get("/api/user-profile")
      .set("Authorization", `Bearer ${token2}`)
      .expect(StatusCodes.OK);
  });
});
