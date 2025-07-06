import { expect } from 'chai';
import sinon from 'sinon';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../src/database';
import 'mocha';

describe('Database Connection', () => {
  let sandbox: sinon.SinonSandbox;
  let consoleLogStub: sinon.SinonStub;
  let mongooseConnectStub: sinon.SinonStub;
  let mongooseDisconnectStub: sinon.SinonStub;
  let originalEnv: NodeJS.ProcessEnv;

  beforeEach(() => {
    // Save original environment
    originalEnv = { ...process.env };
    
    // Create sandbox
    sandbox = sinon.createSandbox();
    
    // Stub console.log to prevent output during tests
    consoleLogStub = sandbox.stub(console, 'log');
    
    // Stub mongoose methods
    mongooseConnectStub = sandbox.stub(mongoose, 'connect').resolves();
    mongooseDisconnectStub = sandbox.stub(mongoose, 'disconnect').resolves();
  });

  afterEach(() => {
    // Restore sandbox and environment
    sandbox.restore();
    process.env = originalEnv;
  });

  describe('connectDB', () => {
    it('should throw an error when MONGODB_URI is missing', async () => {
      // Ensure MONGODB_URI is undefined
      delete process.env.MONGODB_URI;
      
      try {
        await connectDB();
        // If we reach here, the test should fail
        expect.fail('Expected connectDB to throw an error');
      } catch (err) {
        expect(err).to.be.instanceOf(Error);
        expect((err as Error).message).to.equal('Missing MONGODB_URI in .env');
      }
      
      // Verify that mongoose.connect was not called
      expect(mongooseConnectStub.called).to.be.false;
    });

    it('should connect to MongoDB when MONGODB_URI is provided', async () => {
      // Set MONGODB_URI environment variable before any imports
      const testUri = 'mongodb://localhost:27017/test';
      process.env.MONGODB_URI = testUri;
      
      // Reset the module cache to ensure process.env is reread
      const originalModule = require.cache[require.resolve('../src/database')];
      if (originalModule) {
        delete require.cache[require.resolve('../src/database')];
      }
      
      // Re-import the module to get fresh environment variables
      const { connectDB: freshConnectDB } = require('../src/database');
      
      await freshConnectDB();
      
      // Verify that mongoose.connect was called with the correct URI
      expect(mongooseConnectStub.calledOnce).to.be.true;
      expect(mongooseConnectStub.firstCall.args[0]).to.equal(testUri);
      
      // Verify that the success message was logged
      expect(consoleLogStub.calledWith('MongoDB connected')).to.be.true;
      
      // Restore the original module cache if it existed
      if (originalModule) {
        require.cache[require.resolve('../src/database')] = originalModule;
      }
    });
  });

  describe('disconnectDB', () => {
    it('should disconnect from MongoDB', async () => {
      await disconnectDB();
      
      // Verify that mongoose.disconnect was called
      expect(mongooseDisconnectStub.calledOnce).to.be.true;
      
      // Verify that the disconnect message was logged
      expect(consoleLogStub.calledWith('⛓️‍💥 MongoDB disconnected')).to.be.true;
    });
  });
});
