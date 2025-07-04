import type { Request, Response } from "express";
import Router from "./Router";
import type APIRouter from "./APIRouter";
import Trip from "../models/Trip";
import { StatusCodes } from "http-status-codes";
import User from "../models/User";

export default class TripRouter extends Router {
    public constructor(parentRouter: APIRouter, path: string) {
        super(parentRouter, path);

        this.getAsync("/", this.getAllTrips);
        this.postAsync("/", this.createTrip);
        this.deleteAsync("/:id", this.deleteTrip);
    }

    private async getAllTrips(request: Request, response: Response) {
        try {
            const { id } = (request as any).user;
            const trips = await User.findById(id)
                .select("trips").populate("trips").exec();
            response.json(trips!.toJSON());
        } catch (error) {
            console.error("Error fetching trips:", error);
            response
                .status(StatusCodes.INTERNAL_SERVER_ERROR)
                .json({ error: (error as Error).message });
        }
    }

    private async createTrip(request: Request, response: Response) {
        try {
            const {
                name,
                startDate,
                endDate,
                description,
                members = [],
                photo,
            } = request.body;

            const newTrip = new Trip({
                name,
                startDate,
                endDate,
                description,
                members,
                photo,
            });

            const saved = await newTrip.save();
            console.log(`📣 trip:created`, saved);
            response.status(StatusCodes.CREATED).json({ trip: saved });
        } catch (error) {
            console.error("Error creating trip:", error);
            response
                .status(StatusCodes.INTERNAL_SERVER_ERROR)
                .json({ error: (error as Error).message });
        }
    }

    private async deleteTrip(request: Request, response: Response) {
        try {
            const { id } = request.params;
            const deleted = await Trip.findByIdAndDelete(id);

            if (!deleted) {
                response
                    .status(StatusCodes.NOT_FOUND)
                    .json({ error: "Trip not found" });
                return;
            }
            response
                .status(StatusCodes.OK)
                .json({ message: "Trip deleted", trip: deleted });
        } catch (error) {
            console.error("Error deleting trip:", error);
            response
                .status(StatusCodes.INTERNAL_SERVER_ERROR)
                .json({ error: (error as Error).message });
        }
    }
}
