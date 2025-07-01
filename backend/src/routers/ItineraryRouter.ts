import type { Request, Response } from "express";
import Router from "./Router";
import type APIRouter from "./APIRouter";
import ItineraryDay from "../models/Itinerary/ItineraryDay";
import { StatusCodes } from "http-status-codes";

export default class ItineraryRouter extends Router {
    public constructor(parentRouter: APIRouter, path: string) {
        super(parentRouter, path);

        this.getAsync("/", this.getItineraryDays);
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
}
