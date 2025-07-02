import type { Request, Response } from "express";
import Router from "./Router";
import type APIRouter from "./APIRouter";
import ItineraryDay from "../models/Itinerary/ItineraryDay";
import { StatusCodes } from "http-status-codes";

export default class ItineraryRouter extends Router {
    public constructor(parentRouter: APIRouter, path: string) {
        super(parentRouter, path);

        this.getAsync("/", this.getItineraryDays);
        this.postAsync("/", this.createItineraryDays);
    }

    private async getItineraryDays(request: Request, response: Response) {
        try {
            const days = await ItineraryDay.find();
            response.json({ days });
        } catch (error) {
            console.error("Error fetching itinerary days:", error);
            response
                .status(StatusCodes.INTERNAL_SERVER_ERROR)
                .json({ error: (error as Error).message });
        }
    }

    private async createItineraryDays(request: Request, response: Response) {
        try {
            const { tripId, startDate, endDate } = request.body;
            const itineraryDays = [];
            let cursor = new Date(startDate);
            const end = new Date(endDate);

            while (cursor <= end) {
                const dateStr = cursor.toISOString().slice(0, 10);
                const newDay = await ItineraryDay.create({
                    trip_id: tripId,
                    date: dateStr,
                    activities: [],
                });
                itineraryDays.push(newDay);
                cursor.setDate(cursor.getDate() + 1);
            }
            response.status(StatusCodes.CREATED).json({ days: itineraryDays });
        } catch (error) {
            console.error("Error creating itinerary days:", error);
            response
                .status(StatusCodes.INTERNAL_SERVER_ERROR)
                .json({ error: (error as Error).message });
        }
    }
}
