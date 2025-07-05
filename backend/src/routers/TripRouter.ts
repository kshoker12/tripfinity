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
        this.deleteAsync("/", this.deleteTrips);
    }

    private async createTrip(request: Request, response: Response) {
        // const { id: userId } = request.userInfo!;
        try {
            const newTrip = new Trip(request.body);
            // start a transaction session to update both trips and users collections
            const session = await mongoose.startSession();
            const savedTrip = await session.withTransaction(async () => {
                const saved = await newTrip.save();
                const newTripId = saved._id.toHexString();

                // TODO: currently, ideally other members would receive an invite instead of being
                // added directly to their list of trips

                await User.updateMany({
                    _id: { $in: newTrip.members }
                }, {
                    $addToSet: { trips: newTripId }
                }).exec();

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

    private async deleteTrips(request: Request, response: Response) {
        try {
            const { ids } = request.body;
            const objectIds = ids.map((id: string) => new mongoose.Types.ObjectId(id));
            const session = await mongoose.startSession();
            await session.withTransaction(async () => {
                await Trip.deleteMany({ _id: { $in: objectIds } });
                await User.updateMany(
                    { trips: { $in: objectIds } },
                    { $pull: { trips: { $in: objectIds } } }
                );
            });
            // start a transaction session to update both trips and users collections
            response.status(StatusCodes.OK)
                .json({ message: "Trip deleted", trip: ids });
        } catch (error) {
            console.error("Error deleting trip:", error);
            response
                .status(StatusCodes.INTERNAL_SERVER_ERROR)
                .json({ error: (error as Error).message });
        }
    }
}
