import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { expect } from "chai";
import { StatusCodes } from "http-status-codes";
import express from "express";
import User from "../../src/models/User";
import APIRouter from "../../src/routers/APIRouter";
import 'mocha';

describe("User Registration", function() {
  this.timeout(30000);

  let mongoServer: MongoMemoryServer;
  let app: express.Application;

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
  });
  
  beforeEach(async () => {
    await User.deleteMany({});
  });
  
  after(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("should register a new user with valid details", async () => {
    const userData = {
      username: "newuser",
      firstName: "New",
      lastName: "User",
      email: "new.user@example.com",
      password: "securepassword123"
    };
    
    const response = await request(app)
      .post("/api/auth/register")
      .send(userData)
      .expect(StatusCodes.CREATED);
    
    expect(response.body).to.have.property("user");
    expect(response.body).to.have.property("token");
    expect(response.body.user).to.have.property("username", "newuser");
    expect(response.body.user).to.not.have.property("password");
    
    const createdUser = await User.findOne({ username: "newuser" });
    expect(createdUser).to.exist;
    expect(createdUser?.password).to.not.equal("securepassword123");
  });

  it("should reject registration with duplicate username", async () => {
    await User.create({
      username: "existinguser",
      firstName: "Existing",
      lastName: "User",
      email: "existing@example.com",
      password: "hashedpassword",
      photo: "https://example.com/photo.jpg"
    });
    
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        username: "existinguser",
        firstName: "Another",
        lastName: "User",
        email: "different@example.com",
        password: "password123"
      })
      .expect(StatusCodes.CONFLICT);
    
    expect(response.body).to.have.property("error");
    expect(response.body.error).to.include("Username is already taken");
  });

  it("should reject registration with duplicate email", async () => {
    await User.create({
      username: "user1",
      firstName: "User",
      lastName: "One",
      email: "duplicate@example.com",
      password: "hashedpassword",
      photo: "https://example.com/photo.jpg"
    });
    
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        username: "user2",
        firstName: "User",
        lastName: "Two",
        email: "duplicate@example.com",
        password: "password123"
      })
      .expect(StatusCodes.CONFLICT);
    
    expect(response.body).to.have.property("error");
    expect(response.body.error).to.include("Email already registered");
  });

  it("should reject registration with invalid email format", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        username: "invaliduser",
        firstName: "Invalid",
        lastName: "User",
        email: "not-an-email",
        password: "password123"
      })
      .expect(StatusCodes.BAD_REQUEST);
    
    expect(response.body).to.have.property("error");
    expect(response.body.error).to.include("email must be in the form");
  });

  it("should reject registration with missing required fields", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        username: "incompleteuser",
        firstName: "Incomplete",
        // Missing lastName
        email: "incomplete@example.com",
        password: "password123"
      })
      .expect(StatusCodes.BAD_REQUEST);
    
    expect(response.body).to.have.property("error");
    expect(response.body.error).to.include("missing");
  });
});
