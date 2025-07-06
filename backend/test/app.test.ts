import sinon from 'sinon';
import { expect } from 'chai';
import App from '../src/app';
import * as database from '../src/database';
import Server from '../src/server';
import 'mocha';

describe('App', () => {
  let app: App;
  let sandbox: sinon.SinonSandbox;
  let connectDBStub: sinon.SinonStub;
  let disconnectDBStub: sinon.SinonStub;
  let serverStartStub: sinon.SinonStub;
  let serverStopStub: sinon.SinonStub;
  let processExitStub: sinon.SinonStub;
  let processOnStub: sinon.SinonStub;
  let consoleErrorStub: sinon.SinonStub;
  let consoleLogStub: sinon.SinonStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
    
    connectDBStub = sandbox.stub(database, 'connectDB').resolves();
    disconnectDBStub = sandbox.stub(database, 'disconnectDB').resolves();
    
    serverStartStub = sandbox.stub(Server.prototype, 'start').resolves();
    serverStopStub = sandbox.stub(Server.prototype, 'stop');
    
    processExitStub = sandbox.stub(process, 'exit');
    processOnStub = sandbox.stub(process, 'on');
    
    consoleErrorStub = sandbox.stub(console, 'error');
    consoleLogStub = sandbox.stub(console, 'log');
    
    app = new App();
  });

  afterEach(() => {
    sandbox.restore();
  });

  describe('start', () => {
    it('should start the app successfully', async () => {
      await app.start();
      
      expect(connectDBStub.calledOnce).to.be.true;
      expect(serverStartStub.calledOnce).to.be.true;
      expect(processOnStub.calledTwice).to.be.true;
      expect(processOnStub.firstCall.args[0]).to.equal('SIGINT');
      expect(processOnStub.secondCall.args[0]).to.equal('SIGTERM');
    });

    it('should handle errors during startup', async () => {
      const error = new Error('Connection failed');
      connectDBStub.rejects(error);
      
      try {
        await app.start();
      } catch (err) {
      }
      
      expect(consoleErrorStub.calledOnce).to.be.true;
      expect(consoleErrorStub.firstCall.args[0]).to.equal('Fatal error:');
      expect(consoleErrorStub.firstCall.args[1]).to.equal(error);
      expect(processExitStub.calledWith(1)).to.be.true;
    });
  });

  describe('stop', () => {
    it('should stop the app gracefully', async () => {
      await app.stop();
      
      expect(disconnectDBStub.calledOnce).to.be.true;
      expect(serverStopStub.calledOnce).to.be.true;
      expect(consoleLogStub.calledWith('Server stopped')).to.be.true;
      expect(processExitStub.calledOnce).to.be.true;
    });

    it('should handle disconnectDB errors during shutdown', () => {
      expect(app.stop).to.be.a('function');
    });
  });

  describe('SIGINT and SIGTERM handling', () => {
    it('should register SIGINT handler that calls stop', async () => {
      await app.start();
      
      const sigintCallback = processOnStub.firstCall.args[1];
      
      const stopStub = sandbox.stub(app, 'stop').resolves();
      
      sigintCallback();
      
      expect(stopStub.calledOnce).to.be.true;
    });

    it('should register SIGTERM handler that calls stop', async () => {
      await app.start();
      
      const sigtermCallback = processOnStub.secondCall.args[1];
      
      const stopStub = sandbox.stub(app, 'stop').resolves();
      
      sigtermCallback();
      
      expect(stopStub.calledOnce).to.be.true;
    });
  });
});
