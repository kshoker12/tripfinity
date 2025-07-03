import type {Application, NextFunction, Request, Response} from "express";
import Router from "./Router";
import mongoose from "mongoose";
import TripRouter from "./TripRouter";
import BudgetRouter from "./BudgetRouter";
import ChatRouter from "./ChatRouter";
import DocumentRouter from "./DocumentRouter";
import GalleryRouter from "./GalleryRouter";
import ItineraryRouter from "./ItineraryRouter";
import MapRouter from "./MapRouter";
import AuthenticationRouter from "./AuthenticationRouter";
import UserRouter from "./UserRouter";
import {StatusCodes} from "http-status-codes";
import jwt from "jsonwebtoken";

export default class APIRouter extends Router {
    public constructor(app: Application, route: string) {
        super(app, route);

        this.addSubrouter("auth", new AuthenticationRouter(this, "/auth"));

        const protectedRoutes = this.router;
        protectedRoutes.use(this.verifyToken.bind(this));

        this.addSubrouter("users", new UserRouter(this, "/users"));
        this.addSubrouter("trip", new TripRouter(this, "/trips"));
        this.addSubrouter("budget", new BudgetRouter(this, "/budget"));
        this.addSubrouter("chat", new ChatRouter(this, "/chat"));
        this.addSubrouter("document", new DocumentRouter(this, "/document"));
        this.addSubrouter("gallery", new GalleryRouter(this, "/gallery"));
        this.addSubrouter("itinerary", new ItineraryRouter(this, "/itinerary"));
        this.addSubrouter("map", new MapRouter(this, "/map"));

        this.getSync("/db-heath", this.getDatabaseHealth);
    }

    private async getDatabaseHealth(request: Request, response: Response) {
        const ready =
            mongoose.connection.readyState ===
            mongoose.ConnectionStates.connected;
        response.json({ status: ready ? "OK" : "Error" });
    }

    private verifyToken(req: Request, res: Response, next: NextFunction): any {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token)
            return res.status(StatusCodes.UNAUTHORIZED).json({ error: "Please log in to access this resource" });

        try {
            const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET as string) as any;
            (req as any).user = decoded;
            next();
        } catch (error) {
            return res.status(StatusCodes.UNAUTHORIZED).json({
                message: "Invalid token"
            });
        }

    }
}
