import express from "express";
import type { Request, Response, NextFunction } from "express";

export type SyncRequestHandler = (
    request: Request,
    response: Response,
    next: NextFunction
) => void;
export type AsyncRequestHandler = (
    request: Request,
    response: Response,
    next: NextFunction
) => Promise<void>;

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

    protected convertSyncHandlers(...handlers: SyncRequestHandler[]) {
        return handlers.map((handler) => {
            return (request: Request, response: Response, next: NextFunction) =>
                handler.call(this, request, response, next);
        });
    }

    protected convertAsyncHandlers(...handlers: AsyncRequestHandler[]) {
        return handlers.map((handler) => {
            return async (
                request: Request,
                response: Response,
                next: NextFunction
            ) => await handler.call(this, request, response, next);
        });
    }

    protected getSync(path: string, ...handlers: SyncRequestHandler[]) {
        this.router.get(path, ...this.convertSyncHandlers(...handlers));
    }

    protected getAsync(path: string, ...handlers: AsyncRequestHandler[]) {
        this.router.get(path, ...this.convertAsyncHandlers(...handlers));
    }

    protected postSync(path: string, ...handlers: SyncRequestHandler[]) {
        this.router.post(path, ...this.convertSyncHandlers(...handlers));
    }

    protected postAsync(path: string, ...handlers: AsyncRequestHandler[]) {
        this.router.post(path, ...this.convertAsyncHandlers(...handlers));
    }

    protected putSync(path: string, ...handlers: SyncRequestHandler[]) {
        this.router.put(path, ...this.convertSyncHandlers(...handlers));
    }

    protected putAsync(path: string, ...handlers: AsyncRequestHandler[]) {
        this.router.put(path, ...this.convertAsyncHandlers(...handlers));
    }

    protected patchSync(path: string, ...handlers: SyncRequestHandler[]) {
        this.router.patch(path, ...this.convertSyncHandlers(...handlers));
    }

    protected patchAsync(path: string, ...handlers: AsyncRequestHandler[]) {
        this.router.patch(path, ...this.convertAsyncHandlers(...handlers));
    }

    protected deleteSync(path: string, ...handlers: SyncRequestHandler[]) {
        this.router.delete(path, ...this.convertSyncHandlers(...handlers));
    }

    protected deleteAsync(path: string, ...handlers: AsyncRequestHandler[]) {
        this.router.delete(path, ...this.convertAsyncHandlers(...handlers));
    }
}
