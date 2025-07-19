import type { Request, Response } from 'express';
import Router from './Router';
import type APIRouter from './APIRouter';
import { handleRegistration } from '../controllers/auth/registrationController';
import { handleLogin } from '../controllers/auth/loginController';
import { handleRefresh } from '../controllers/auth/refreshController';
import {handleLogout} from "../controllers/auth/logoutController";

export default class AuthenticationRouter extends Router {
	public constructor(parentRouter: APIRouter, path: string) {
		super(parentRouter, path);

		this.post('/register', this.registerUser);
		this.post('/login', this.loginUser);
		this.get('/refresh', this.refreshToken);
		this.get('/logout', this.logoutUser);
	}

	private async registerUser(request: Request, response: Response) {
		await handleRegistration(request, response);
	}

	private async loginUser(request: Request, response: Response) {
		await handleLogin(request, response);
	}

	private async refreshToken(request: Request, response: Response) {
		await handleRefresh(request, response);
	}

	private async logoutUser(request: Request, response: Response) {
		await handleLogout(request, response);
	}
}
