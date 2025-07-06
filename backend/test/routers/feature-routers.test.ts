import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { expect } from "chai";
import sinon from "sinon";
import { StatusCodes } from "http-status-codes";
import express from "express";
import jwt from "jsonwebtoken";
import User from "../../src/models/User";
import APIRouter from "../../src/routers/APIRouter";
import { AuthUserInfo } from "../../src/utils/types";
import 'mocha';

describe("Feature Routers", function() {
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

  describe("BudgetRouter", () => {
    it("should get all transactions", async () => {
      const response = await request(app)
        .get("/api/budget")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200);
      
      expect(response.body).to.have.property("transactions");
      expect(response.body.transactions).to.be.an("array");
    });

    it("should handle errors when fetching transactions", async () => {
      // Stub the Transaction.find method to throw an error
      const findStub = sandbox.stub(mongoose.Model, "find").throws(new Error("Database connection error"));
      const consoleErrorStub = sandbox.stub(console, "error");
      
      const response = await request(app)
        .get("/api/budget")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(StatusCodes.INTERNAL_SERVER_ERROR);
      
      expect(response.body).to.have.property("error");
      expect(response.body.error).to.equal("Database connection error");
      
      // Verify the stubs were called
      expect(findStub.calledOnce).to.be.true;
      expect(consoleErrorStub.calledOnce).to.be.true;
    });
  });

  describe("ChatRouter", () => {
    it("should get all messages", async () => {
      const response = await request(app)
        .get("/api/chat")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200);
      
      expect(response.body).to.have.property("messages");
      expect(response.body.messages).to.be.an("array");
    });

    it("should handle errors when fetching messages", async () => {
      const findStub = sandbox.stub(mongoose.Model, "find").throws(new Error("Database connection error"));
      const consoleErrorStub = sandbox.stub(console, "error");
      
      const response = await request(app)
        .get("/api/chat")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(StatusCodes.INTERNAL_SERVER_ERROR);
      
      expect(response.body).to.have.property("error");
      expect(response.body.error).to.equal("Database connection error");
      
      expect(findStub.calledOnce).to.be.true;
      expect(consoleErrorStub.calledOnce).to.be.true;
    });
  });

  describe("DocumentRouter", () => {
    it("should get all documents", async () => {
      const response = await request(app)
        .get("/api/document")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200);
      
      expect(response.body).to.have.property("documents");
      expect(response.body.documents).to.be.an("array");
    });

    it("should handle errors when fetching documents", async () => {
      const findStub = sandbox.stub(mongoose.Model, "find").throws(new Error("Database connection error"));
      const consoleErrorStub = sandbox.stub(console, "error");
      
      const response = await request(app)
        .get("/api/document")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(StatusCodes.INTERNAL_SERVER_ERROR);
      
      expect(response.body).to.have.property("error");
      expect(response.body.error).to.equal("Database connection error");
      
      expect(findStub.calledOnce).to.be.true;
      expect(consoleErrorStub.calledOnce).to.be.true;
    });
  });

  describe("GalleryRouter", () => {
    it("should get all gallery images", async () => {
      const response = await request(app)
        .get("/api/gallery")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200);
      
      expect(response.body).to.have.property("images");
      expect(response.body.images).to.be.an("array");
    });

    it("should handle errors when fetching gallery images", async () => {
      const findStub = sandbox.stub(mongoose.Model, "find").throws(new Error("Database connection error"));
      const consoleErrorStub = sandbox.stub(console, "error");
      
      const response = await request(app)
        .get("/api/gallery")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(StatusCodes.INTERNAL_SERVER_ERROR);
      
      expect(response.body).to.have.property("error");
      expect(response.body.error).to.equal("Database connection error");
      
      expect(findStub.calledOnce).to.be.true;
      expect(consoleErrorStub.calledOnce).to.be.true;
    });
  });

  describe("ItineraryRouter", () => {
    it("should get all itinerary days", async () => {
      const response = await request(app)
        .get("/api/itinerary")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200);
      
      expect(response.body).to.have.property("days");
      expect(response.body.days).to.be.an("array");
    });

    it("should handle errors when fetching itinerary days", async () => {
      const findStub = sandbox.stub(mongoose.Model, "find").throws(new Error("Database connection error"));
      const consoleErrorStub = sandbox.stub(console, "error");
      
      const response = await request(app)
        .get("/api/itinerary")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(StatusCodes.INTERNAL_SERVER_ERROR);
      
      expect(response.body).to.have.property("error");
      expect(response.body.error).to.equal("Database connection error");
      
      expect(findStub.calledOnce).to.be.true;
      expect(consoleErrorStub.calledOnce).to.be.true;
    });

    it("should create itinerary days", async () => {
      const createItineraryDayStub = sandbox.stub();
      
      const day1 = { 
        _id: new mongoose.Types.ObjectId(),
        trip_id: new mongoose.Types.ObjectId(),
        date: "2025-07-01",
        activities: []
      };
      
      const day2 = { 
        _id: new mongoose.Types.ObjectId(),
        trip_id: new mongoose.Types.ObjectId(),
        date: "2025-07-02",
        activities: []
      };
      
      const day3 = { 
        _id: new mongoose.Types.ObjectId(),
        trip_id: new mongoose.Types.ObjectId(),
        date: "2025-07-03",
        activities: []
      };
      
      createItineraryDayStub.onFirstCall().resolves(day1);
      createItineraryDayStub.onSecondCall().resolves(day2);
      createItineraryDayStub.onThirdCall().resolves(day3);
      
      sandbox.stub(mongoose.Model, "create").callsFake(createItineraryDayStub);
      
      const tripId = new mongoose.Types.ObjectId().toString();
      const startDate = "2025-07-01";
      const endDate = "2025-07-03";
      
      const response = await request(app)
        .post("/api/itinerary")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({ tripId, startDate, endDate })
        .expect(StatusCodes.CREATED);
      
      expect(response.body).to.have.property("days");
      expect(response.body.days).to.be.an("array");
      expect(response.body.days.length).to.equal(3);
      
      expect(createItineraryDayStub.callCount).to.equal(3);
    });

    it("should handle errors when creating itinerary days", async () => {
      const createStub = sandbox.stub(mongoose.Model, "create").throws(new Error("Database connection error"));
      const consoleErrorStub = sandbox.stub(console, "error");
      
      const tripId = new mongoose.Types.ObjectId().toString();
      const startDate = "2025-07-01";
      const endDate = "2025-07-03";
      
      const response = await request(app)
        .post("/api/itinerary")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({ tripId, startDate, endDate })
        .expect(StatusCodes.INTERNAL_SERVER_ERROR);
      
      expect(response.body).to.have.property("error");
      expect(response.body.error).to.equal("Database connection error");
      
      expect(createStub.calledOnce).to.be.true;
      expect(consoleErrorStub.calledOnce).to.be.true;
    });
  });

  // For AuthenticationRouter line 26
  describe("AuthenticationRouter", () => {
    it("should attempt to refresh a token", async () => {
      const response = await request(app)
        .post("/api/auth/refresh")
        .send({ refreshToken: "test-refresh-token" })
        .expect(StatusCodes.NOT_IMPLEMENTED);
      
      expect(response.body).to.have.property("message");
      expect(response.body.message).to.equal("Token refresh not implemented yet");
    });
  });
});
