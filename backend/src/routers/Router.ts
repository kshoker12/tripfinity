import express from 'express';
import type { Request, Response, NextFunction } from 'express';

export type RequestHandler = (request: Request, response: Response, next: NextFunction) => void;

export default abstract class Router {
	protected readonly router: express.Router;
	protected readonly subrouters: Map<string, Router>;

	public constructor(parentRouter: Router | express.Router, path: string) {
		this.router = express.Router();

		if (parentRouter instanceof Router) {
			parentRouter = parentRouter.router;
		}
		parentRouter.use(path, this.router);

		this.subrouters = new Map();
	}

	public addSubrouter(key: string, router: Router) {
		this.subrouters.set(key, router);
	}

	public removeSubrouter(key: string) {
		this.subrouters.delete(key);
	}

	protected bindHandlers(...handlers: RequestHandler[]) {
		return handlers.map((handler) => handler.bind(this));
	}

	protected get(path: string, ...handlers: RequestHandler[]) {
		this.router.get(path, ...this.bindHandlers(...handlers));
	}

	protected post(path: string, ...handlers: RequestHandler[]) {
		this.router.post(path, ...this.bindHandlers(...handlers));
	}

	protected put(path: string, ...handlers: RequestHandler[]) {
		this.router.put(path, ...this.bindHandlers(...handlers));
	}

	protected patch(path: string, ...handlers: RequestHandler[]) {
		this.router.patch(path, ...this.bindHandlers(...handlers));
	}

	protected delete(path: string, ...handlers: RequestHandler[]) {
		this.router.delete(path, ...this.bindHandlers(...handlers));
	}
}
