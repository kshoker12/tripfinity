import { expect } from 'chai';
import sinon from 'sinon';
import fs from 'fs';
import path from 'path';
import 'mocha';


describe('Main Application Entry Point', function() {
  let sandbox: sinon.SinonSandbox;
  
  beforeEach(function() {
    sandbox = sinon.createSandbox();
    
    sandbox.stub(console, 'log');
  });
  
  afterEach(function() {
    sandbox.restore();
    
    delete require.cache[require.resolve('../src/main')];
  });
  
  it('should have the expected module structure', function() {
    const mainFilePath = path.resolve(__dirname, '../src/main.ts');
    const code = fs.readFileSync(mainFilePath, 'utf-8');
    
    expect(code).to.include('import App from "./app"');
    expect(code).to.include('if (require.main === module)');
    expect(code).to.include('const app = new App()');
    expect(code).to.include('app.start()');
  });
  
//   // Test 2: Test the conditional logic - when run directly
//   it('should start the app when executed directly', function() {
//     // Save original module state
//     const originalModule = require.main;
    
//     const startMock = sandbox.stub();
//     const AppMock = sandbox.stub().returns({ start: startMock });
    
//     try {
//       sandbox.stub(require('dotenv'), 'config').returns({});
      
//       // Mock the App import
//       const proxyquire = require('proxyquire').noCallThru();
      
//       Object.defineProperty(require, 'main', { value: module });
      
//       proxyquire('../src/main', {
//         './app': { default: AppMock }
//       });
      
//       expect(AppMock.calledOnce).to.be.true;
//       expect(startMock.calledOnce).to.be.true;
//     } finally {
//       // Restore module state
//       Object.defineProperty(require, 'main', { value: originalModule });
//     }
//   });
  
  it('should not start the app when imported as a module', function() {
    const originalModule = require.main;
    
    const startMock = sandbox.stub();
    const AppMock = sandbox.stub().returns({ start: startMock });
    
    try {
      sandbox.stub(require('dotenv'), 'config').returns({});
      
      Object.defineProperty(require, 'main', { 
        value: { id: 'different-module' } 
      });
      
      // Load main.ts with our mocks
      const proxyquire = require('proxyquire').noCallThru();
      proxyquire('../src/main', {
        './app': { default: AppMock }
      });
      
      // Verify App was not instantiated or started
      expect(AppMock.called).to.be.false;
      expect(startMock.called).to.be.false;
    } finally {
      // Restore module state
      Object.defineProperty(require, 'main', { value: originalModule });
    }
  });
});
