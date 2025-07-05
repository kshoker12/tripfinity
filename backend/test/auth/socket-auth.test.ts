import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { expect } from "chai";
import jwt from "jsonwebtoken";
import { createServer } from "http";
import { Server as SocketIOServer, Socket as ServerSocket } from "socket.io";
import { io as ioc, Socket as ClientSocket } from "socket.io-client";
import express from "express";
import User from "../../src/models/User";
import { AuthUserInfo } from "../../src/utils/types";
import 'mocha';

describe("Socket Authentication Middleware", function() {
  this.timeout(30000);

  let mongoServer: MongoMemoryServer;
  let app: express.Application;
  let httpServer: ReturnType<typeof createServer>;
  let io: SocketIOServer;
  let clientSocket: ClientSocket;
  let userId: string;
  let validToken: string;
  const TEST_SECRET = "test-socket-auth-key";
  let serverPort: number;

  const socketAuthMiddleware = (socket: ServerSocket, next: (error?: any) => void) => {
    const token = socket.handshake.auth.token ?? 
      socket.handshake.headers.authorization?.split(' ')[1];

    if (!token) {
      return next(new Error("Authentication token is required"));
    }

    try {
      const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET as string) as AuthUserInfo;
      (socket as any).userInfo = decoded;
      next();
    } catch {
      next(new Error("Invalid authentication token"));
    }
  };

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    console.log('Test MongoDB URI:', uri);
    await mongoose.connect(uri);
    
    process.env.ACCESS_TOKEN_SECRET = TEST_SECRET;
    
    app = express();
    
    httpServer = createServer(app);
    io = new SocketIOServer(httpServer);
    
    io.use(socketAuthMiddleware);
    
    io.on('connection', (socket) => {
      socket.emit('authenticated', { 
        status: 'success', 
        userId: (socket as any).userInfo?.id 
      });
      
      socket.on('echo', (data, callback) => {
        callback({ 
          data, 
          user: (socket as any).userInfo 
        });
      });
    });
    
    await new Promise<void>(resolve => {
      httpServer.listen(0, () => {
        const address = httpServer.address() as { port: number };
        serverPort = address.port;
        console.log(`Test Socket.IO server running on port ${serverPort}`);
        resolve();
      });
    });
    
    const testUser = new User({
      username: "socket_user",
      firstName: "Socket",
      lastName: "User",
      email: "socket@example.com",
      password: "hashedpassword",
      photo: "https://example.com/photo.jpg",
      friends: [],
      trips: []
    });
    
    const savedUser = await testUser.save();
    userId = savedUser._id.toString();
    
    validToken = jwt.sign({ 
      id: userId, 
      username: "socket_user" 
    } as AuthUserInfo, TEST_SECRET);
  });
  
  afterEach(() => {
    if (clientSocket && clientSocket.connected) {
      clientSocket.disconnect();
    }
  });
  
  after(async () => {
    io.close();
    httpServer.close();
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("should authenticate socket connections with valid token", (done) => {
    clientSocket = ioc(`http://localhost:${serverPort}`, {
      auth: {
        token: validToken
      },
      transports: ['websocket']
    });
    
    clientSocket.on('authenticated', (data) => {
      try {
        expect(data).to.have.property('status', 'success');
        expect(data).to.have.property('userId', userId);
        done();
      } catch (err) {
        done(err);
      }
    });
  });
  
  it("should reject socket connections without a token", (done) => {
    clientSocket = ioc(`http://localhost:${serverPort}`, {
      transports: ['websocket']
    });
    
    clientSocket.on('connect_error', (err) => {
      try {
        expect(err.message).to.include('Authentication token is required');
        done();
      } catch (error) {
        done(error);
      }
    });
  });
  
  it("should reject socket connections with invalid token", (done) => {
    clientSocket = ioc(`http://localhost:${serverPort}`, {
      auth: {
        token: 'invalid.token.here'
      },
      transports: ['websocket']
    });
    
    clientSocket.on('connect_error', (err) => {
      try {
        expect(err.message).to.include('Invalid authentication token');
        done();
      } catch (error) {
        done(error);
      }
    });
  });
  
  it("should attach user info to the socket object", (done) => {
    clientSocket = ioc(`http://localhost:${serverPort}`, {
      auth: {
        token: validToken
      },
      transports: ['websocket']
    });
    
    clientSocket.on('connect', () => {
      clientSocket.emit('echo', { test: 'data' }, (response: any) => {
        try {
          expect(response).to.have.property('user');
          expect(response.user).to.have.property('id', userId);
          expect(response.user).to.have.property('username', 'socket_user');
          done();
        } catch (err) {
          done(err);
        }
      });
    });
  });
});
