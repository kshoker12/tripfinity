import type { Application, NextFunction, Request, Response } from 'express';
import Router from './Router';
import mongoose from 'mongoose';
import TripRouter from './TripRouter';
import BudgetRouter from './BudgetRouter';
import ChatRouter from './ChatRouter';
import DocumentRouter from './DocumentRouter';
import GalleryRouter from './GalleryRouter';
import ItineraryRouter from './ItineraryRouter';
import MapRouter from './MapRouter';
import AuthenticationRouter from './AuthenticationRouter';
import UserRouter from './UserRouter';
import { StatusCodes } from 'http-status-codes';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { AuthUserInfo } from '../utils/types';
import LLMRouter from './LLMRouter';

export default class APIRouter extends Router {
	public constructor(app: Application, route: string) {
		super(app, route);

		this.addSubrouter('auth', new AuthenticationRouter(this, '/auth'));

		const protectedRoutes = this.router;
		protectedRoutes.use(this.verifyToken.bind(this));

		this.addSubrouter('users', new UserRouter(this, '/users'));
		this.addSubrouter('trip', new TripRouter(this, '/trips'));
		this.addSubrouter('budget', new BudgetRouter(this, '/budget'));
		this.addSubrouter('chat', new ChatRouter(this, '/chat'));
		this.addSubrouter('document', new DocumentRouter(this, '/document'));
		this.addSubrouter('gallery', new GalleryRouter(this, '/gallery'));
		this.addSubrouter('itinerary', new ItineraryRouter(this, '/itinerary'));
		this.addSubrouter('map', new MapRouter(this, '/map'));
		this.addSubrouter('llm', new LLMRouter(this, '/llm'));

		this.get('/user-profile', this.getUserProfile);

		this.get('/db-health', this.getDatabaseHealth);
	}

	private async getDatabaseHealth(request: Request, response: Response) {
		const ready = mongoose.connection.readyState === mongoose.ConnectionStates.connected;
		response.json({ status: ready ? 'OK' : 'Error' });
	}

	private async getUserProfile(request: Request, response: Response) {
		const { id } = request.userInfo!;
		try {
			const userProfile = await User.findById(id)
				.select('_id username firstName lastName email trips')
				.populate('trips')
				.exec();
			if (userProfile) {
				response.json(userProfile);
			} else {
				response.status(StatusCodes.NOT_FOUND).json({ error: 'No such user exists.' });
			}
		} catch (error) {
			console.error('Error fetching user profile:', error);
			response
				.status(StatusCodes.INTERNAL_SERVER_ERROR)
				.json({ error: (error as Error).message });
		}
	}

	private async verifyToken(
		request: Request,
		response: Response,
		next: NextFunction
	): Promise<any> {
		const token = request.headers.authorization?.split(' ')[1];
		if (!token) {
			console.log('Rejected request because: No token provided');
			return response.status(StatusCodes.UNAUTHORIZED).json({ error: 'Unauthenticated' });
		}

		try {
			const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET as string) as any;
			if (!decoded.id || !decoded.username) {
				console.log('Rejected request because: invalid access token');
				return response
					.status(StatusCodes.UNAUTHORIZED)
					.json({ error: 'Unauthorized, invalid access token' });
			}
			const { id, username } = decoded as AuthUserInfo;
			const userExists = await User.exists({ _id: id, username }).exec();
			if (!userExists) {
				console.log('Rejected request because: User doesn\'t exist');
				return response
					.status(StatusCodes.NOT_FOUND)
					.json({ error: 'Unauthorized, user not found' });
			}
			// attach user info to request for subsequent handlers to use
			request.userInfo = decoded;
			next();
		} catch {
			response.sendStatus(StatusCodes.UNAUTHORIZED);
		}
	}
}
