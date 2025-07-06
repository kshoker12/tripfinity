import { expect } from 'chai';
import sinon from 'sinon';
import { Server as SocketIOServer, Socket } from 'socket.io';
import UserTripRoomSession from '../src/session';
import { allSocketControllers } from '../src/controllers/controllers';
import 'mocha';

describe('UserTripRoomSession', () => {
  let sandbox: sinon.SinonSandbox;
  let mockServer: any;
  let mockSocket: any;
  let mockControllers: any[];
  let sessionInfo: any;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
    
    mockServer = {
      to: sandbox.stub().returnsThis(),
      emit: sandbox.stub()
    };
    
    mockSocket = {
      id: 'socket-123',
      on: sandbox.stub(),
      removeAllListeners: sandbox.stub(),
      emit: sandbox.stub(),
      join: sandbox.stub()
    };
    
    sessionInfo = {
      userId: 'user-123',
      tripId: 'trip-456',
      roomName: 'room-789'
    };
    
    mockControllers = [...allSocketControllers];
  });
  
  afterEach(() => {
    sandbox.restore();
  });

  describe('Constructor', () => {
    it('should initialize with session info and socket', () => {
      const session = new UserTripRoomSession(sessionInfo, mockServer as any, mockSocket);
      
      expect(session.sessionInfo).to.deep.equal(sessionInfo);
      
      expect(session.socketsCount).to.equal(1);
      
      expect(session.hasActiveSockets).to.be.true;
    });
  });

  describe('addSockets', () => {
    it('should add new sockets to the session', () => {
      const session = new UserTripRoomSession(sessionInfo, mockServer as any, mockSocket);
      
      const mockSocket2 = { 
        id: 'socket-456', 
        on: sandbox.stub(),
        removeAllListeners: sandbox.stub()
      };
      const mockSocket3 = { 
        id: 'socket-789', 
        on: sandbox.stub(),
        removeAllListeners: sandbox.stub()
      };
      
      session.addSockets(mockSocket2 as any, mockSocket3 as any);
      
      expect(session.socketsCount).to.equal(3);
      
      expect(mockSocket2.on.called).to.be.true;
      expect(mockSocket3.on.called).to.be.true;
    });

    it('should not add a socket that already exists', () => {
      const session = new UserTripRoomSession(sessionInfo, mockServer as any, mockSocket);
      
      session.addSockets(mockSocket as any);
      
      expect(session.socketsCount).to.equal(1);
    });
  });

  describe('removeSockets', () => {
    it('should remove sockets from the session', () => {
      const session = new UserTripRoomSession(sessionInfo, mockServer as any, mockSocket);
      
      const mockSocket2 = { 
        id: 'socket-456', 
        on: sandbox.stub(),
        removeAllListeners: sandbox.stub()
      };
      session.addSockets(mockSocket2 as any);
      
      expect(session.socketsCount).to.equal(2);
      
      session.removeSockets(mockSocket as any);
      
      expect(session.socketsCount).to.equal(1);
      
      expect(mockSocket.removeAllListeners.called).to.be.true;
    });

    it('should handle removing a socket that does not exist', () => {
      const session = new UserTripRoomSession(sessionInfo, mockServer as any, mockSocket);
      
      const nonExistingSocket = { 
        id: 'socket-999', 
        removeAllListeners: sandbox.stub() 
      };
      
      session.removeSockets(nonExistingSocket as any);
      
      expect(session.socketsCount).to.equal(1);
      
      expect(nonExistingSocket.removeAllListeners.called).to.be.false;
    });
  });

  describe('Socket Event Registration', () => {
    it('should register trip event listeners for sockets', () => {
      const mockTripController = {
        trip: {
          'trip:update': sandbox.stub(),
          'trip:delete': sandbox.stub()
        }
      };
      
      Object.defineProperty(require('../src/controllers/controllers'), 'allSocketControllers', {
        get: () => [mockTripController],
        configurable: true
      });
      
      const session = new UserTripRoomSession(sessionInfo, mockServer as any, mockSocket);
      
      expect(mockSocket.on.callCount).to.be.at.least(2);
      expect(mockSocket.on.calledWith('trip:update')).to.be.true;
      expect(mockSocket.on.calledWith('trip:delete')).to.be.true;
    });
    
    it('should handle event with callback', () => {
      const eventCallback = (response: any) => {};
      let capturedCallback: Function | null = null;
      let capturedArgs: any[] = [];
      
      const mockSocketWithCallback = {
        id: 'socket-123',
        on: (event: string, handler: Function) => {
          if (event === 'test:event') {
            handler('test-data', eventCallback);
          }
        },
        removeAllListeners: sandbox.stub()
      };
      
      const mockControllerWithCallback = {
        trip: {
          'test:event': (sessionInfo: any, server: any, socket: any, callback: any, ...args: any[]) => {
            capturedCallback = callback;
            capturedArgs = args;
          }
        }
      };
      
      Object.defineProperty(require('../src/controllers/controllers'), 'allSocketControllers', {
        get: () => [mockControllerWithCallback],
        configurable: true
      });
      
      const session = new UserTripRoomSession(sessionInfo, mockServer as any, mockSocketWithCallback as any);
      
      expect(capturedCallback).to.equal(eventCallback);
      expect(capturedArgs).to.deep.equal(['test-data']);
    });
  });
  
  describe('Session Properties', () => {
    it('should return correct session info', () => {
      const session = new UserTripRoomSession(sessionInfo, mockServer as any, mockSocket);
      expect(session.sessionInfo).to.deep.equal(sessionInfo);
    });
    
    it('should return correct sockets count', () => {
      const session = new UserTripRoomSession(sessionInfo, mockServer as any, mockSocket);
      expect(session.socketsCount).to.equal(1);
      
      const mockSocket2 = { id: 'socket-456', on: sandbox.stub(), removeAllListeners: sandbox.stub() };
      session.addSockets(mockSocket2 as any);
      expect(session.socketsCount).to.equal(2);
    });
    
    it('should return correct hasActiveSockets state', () => {
      const session = new UserTripRoomSession(sessionInfo, mockServer as any, mockSocket);
      expect(session.hasActiveSockets).to.be.true;
      
      session.removeSockets(mockSocket as any);
      expect(session.hasActiveSockets).to.be.false;
    });
  });
});
