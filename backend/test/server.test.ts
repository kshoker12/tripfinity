import 'mocha';
import { expect } from 'chai';
import express from 'express';
import sinon from 'sinon';
import Server from '../src/server';
import { Server as SocketIOServer } from 'socket.io';
import http from 'http';
import jwt from 'jsonwebtoken';
import { connectDB } from '../src/database';

describe('Server', function () {
	let app: express.Application;
	let server: Server;
	let httpServerStub: sinon.SinonStubbedInstance<http.Server>;
	let sandbox: sinon.SinonSandbox;
	let socketIOStub: sinon.SinonStubbedInstance<SocketIOServer>;

	before(async () => {
		// FIXME
		process.env.MONGODB_URI =
			'mongodb+srv://generic_user:generic_user@data.qb2wnej.mongodb.net/main?retryWrites=true&w=majority&appName=data';
		await connectDB();
	});

	beforeEach(async function () {
		sandbox = sinon.createSandbox();

		app = express();

		process.env.PORT = '3001';
		process.env.CORS_ORIGIN = 'http://localhost:5173';
		process.env.ACCESS_TOKEN_SECRET = 'test-secret';
	});

	afterEach(function () {
		sandbox.restore();
	});

	describe('Constructor', function () {
		it('should initialize the server with middleware and routes', function () {
			const useSpy = sandbox.spy(app, 'use');

			server = new Server(app);

			expect(useSpy.called).to.be.true;
			expect(useSpy.callCount).to.be.at.least(3);
		});
	});

	describe('Start and Stop', function () {
		beforeEach(function () {
			server = new Server(app);

			httpServerStub = sandbox.createStubInstance(http.Server);

			sandbox.stub(app, 'listen').returns(httpServerStub as unknown as http.Server);

			sandbox.stub(console, 'log');

			socketIOStub = {
				use: sandbox.stub(),
				on: sandbox.stub(),
				disconnectSockets: sandbox.stub(),
			} as unknown as sinon.SinonStubbedInstance<SocketIOServer>;

			const SocketIOMock = sandbox.stub().returns(socketIOStub);
			sandbox.replace(require('socket.io'), 'Server', SocketIOMock);
		});

		it('should start the server and initialize socket.io', async function () {
			(app.listen as sinon.SinonStub).callsFake((port, callback) => {
				if (callback) callback();
				return httpServerStub as unknown as http.Server;
			});

			await server.start();

			expect(socketIOStub.use.called).to.be.true;
			expect(socketIOStub.on.called).to.be.true;
		});

		it('should handle errors when starting the server', async function () {
			const testError = new Error('Test server start error');

			(app.listen as sinon.SinonStub).callsFake((port, callback) => {
				if (callback) callback(testError);
				return httpServerStub as unknown as http.Server;
			});

			try {
				server.stop();
				await server.start();
				expect.fail('Expected start to throw an error');
			} catch (error: any) {
				expect(error.message).to.include('Test server start error');
			}
		});

		it('should stop the server and disconnect sockets', function () {
			Object.defineProperty(server, 'server', {
				value: httpServerStub,
				writable: true,
			});

			Object.defineProperty(server, 'io', {
				value: socketIOStub,
				writable: true,
			});

			server.stop();

			expect(httpServerStub.closeAllConnections.called).to.be.true;
			expect(socketIOStub.disconnectSockets.called).to.be.true;
		});
	});

	describe('Socket Authentication Middleware', function () {
		it('should authenticate valid tokens', async function () {
			server = new Server(app);

			const socketAuthMiddleware = server['socketAuthMiddleware'];

			const VALID_ACCESS_TOKEN =
				'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImJpbGx5bGkiLCJpZCI6IjY4NjA4OTc4MzUzMWQ4ZjVjNjM3ZTU3ZSIsImlhdCI6MTc1MTc3NzY2NH0.77XTsk7A-4HOrplxJsZqjefN8GjBgtDTeafxVJIzrv4';
			const mockSocket: any = {
				handshake: {
					auth: {
						token: VALID_ACCESS_TOKEN,
					},
					headers: {},
				},
			};
			const nextCallback = sandbox.spy();

			const userAuthInfo = { id: '686089783531d8f5c637e57e', username: 'billyli' };
			sandbox.stub(jwt, 'verify').callsFake(() => userAuthInfo);

			await socketAuthMiddleware(mockSocket, nextCallback);

			// FIXME
			expect(nextCallback.calledOnce).to.be.true;
			expect(nextCallback.firstCall.args.at(0)).to.be.undefined;

			expect(mockSocket.userInfo).to.deep.equal(userAuthInfo);
		});

		it('should reject requests without tokens', function () {
			server = new Server(app);

			const socketAuthMiddleware = server['socketAuthMiddleware'];

			const mockSocket = {
				handshake: {
					auth: {},
					headers: {},
				},
			};
			const nextCallback = sandbox.spy();

			socketAuthMiddleware(mockSocket as any, nextCallback);

			expect(nextCallback.calledOnce).to.be.true;
			expect(nextCallback.firstCall.args[0]).to.be.an.instanceOf(Error);
			expect(nextCallback.firstCall.args[0].message).to.equal(
				'Authentication token is required'
			);
		});
	});
});
