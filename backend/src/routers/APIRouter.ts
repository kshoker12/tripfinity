import type { Application, Request, Response } from "express";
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

export default class APIRouter extends Router {
    public constructor(app: Application, route: string) {
        super(app, route);

        this.addSubrouter("trip", new TripRouter(this, "/trips"));
        this.addSubrouter("auth", new AuthenticationRouter(this, "/auth"));
        this.addSubrouter("users", new UserRouter(this, "/users"));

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
}
