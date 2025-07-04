import type { Request, Response } from "express";
import Router from "./Router";
import type APIRouter from "./APIRouter";
import Trip from "../models/Trip";
import { StatusCodes } from "http-status-codes";
import User from "../models/User";
import mongoose from "mongoose";

export default class TripRouter extends Router {
    public constructor(parentRouter: APIRouter, path: string) {
        super(parentRouter, path);

        this.postAsync("/", this.createTrip);
        this.deleteAsync("/:id", this.deleteTrip);
    }

    private async createTrip(request: Request, response: Response) {
        const { id: userId } = request.userInfo!;
        try {
            const newTrip = new Trip(request.body);
            // start a transaction session to update both trips and users collections
            const session = await mongoose.startSession();
            const savedTrip = await session.withTransaction(async () => {
                const saved = await newTrip.save();
                const newTripId = saved._id.toHexString();

                // update user object and add trip ID to the list of trips
                await User.findByIdAndUpdate(userId, { $push: { trips: newTripId } }).exec();

                // TODO: currently, no attempt is made to add this new trip ID to the other member's
                // array of trip IDs, ideally they would receive an invite instead of being added
                // directly to their list of trips
                return saved;
            });
            console.log(`📣 A new trip ${savedTrip.name} with ID '${savedTrip.id}' has been created.`);
            response.status(StatusCodes.CREATED).json({ trip: savedTrip });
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
