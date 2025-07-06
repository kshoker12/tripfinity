import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import sinon from "sinon";
import { expect } from "chai";
import { StatusCodes } from "http-status-codes";
import express, { Request, Response } from "express";
import User from "../../src/models/User";
import Trip from "../../src/models/Trip";
import TripRouter from "../../src/routers/TripRouter";
import UserRouter from "../../src/routers/UserRouter";
import 'mocha';

describe("Direct Router Tests", function() {
  let mongoServer: MongoMemoryServer;
  let sandbox: sinon.SinonSandbox;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let tripRouter: TripRouter;
  let userRouter: UserRouter;
  let resJson: sinon.SinonStub;
  let resStatus: sinon.SinonStub;
  let userId: string;

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    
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
    
    const expressRouter = express.Router();
    const mockRouter = {
      router: expressRouter,
      use: expressRouter.use.bind(expressRouter)
    };
    
    tripRouter = new TripRouter(mockRouter as any, "/trips");
    userRouter = new UserRouter(mockRouter as any, "/users");
  });
  
  beforeEach(() => {
    sandbox = sinon.createSandbox();
    
    resJson = sandbox.stub();
    resStatus = sandbox.stub();
    resStatus.returns({ json: resJson });
    
    mockResponse = {
      status: resStatus,
      json: resJson
    };
    
    mockRequest = {
      params: {},
      body: {},
      userInfo: { id: userId, username: "testuser" }
    };
  });
  
  afterEach(() => {
    sandbox.restore();
  });

  after(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  describe("TripRouter", () => {
    describe("deleteTrips", () => {
      it("should return error when request body has invalid ids", async () => {
        mockRequest.body = { ids: ["invalid-id"] };
        
        const consoleErrorStub = sandbox.stub(console, "error");
        
        // @ts-ignore: Access private method for testing
        await tripRouter.deleteTrips(mockRequest as Request, mockResponse as Response);
        
        expect(resStatus.calledWith(StatusCodes.INTERNAL_SERVER_ERROR)).to.be.true;
        expect(resJson.firstCall.args[0]).to.have.property('error').that.includes("input must be a 24 character hex string");
        expect(consoleErrorStub.called).to.be.true;
      });
      
      it("should handle transaction error", async () => {
        const tripId = new mongoose.Types.ObjectId().toString();
        mockRequest.body = { ids: [tripId] };
        
        const errorMsg = "Transaction error";
        const sessionMock = {
          withTransaction: sandbox.stub().throws(new Error(errorMsg)),
          endSession: sandbox.stub()
        };
        
        sandbox.stub(mongoose, "startSession").resolves(sessionMock as any);
        sandbox.stub(console, "error");
        
        // @ts-ignore: Access private method for testing
        await tripRouter.deleteTrips(mockRequest as Request, mockResponse as Response);
        
        expect(resStatus.calledWith(StatusCodes.INTERNAL_SERVER_ERROR)).to.be.true;
        expect(resJson.calledWith({ error: errorMsg })).to.be.true;
      });
    });
  });
});
