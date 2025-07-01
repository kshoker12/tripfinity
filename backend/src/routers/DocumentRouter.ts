import type { Request, Response } from "express";
import Router from "./Router";
import type APIRouter from "./APIRouter";
import TripDocument from "../models/DocumentDrawer/TripDocument";
import { StatusCodes } from "http-status-codes";

export default class DocumentRouter extends Router {
    public constructor(parentRouter: APIRouter, path: string) {
        super(parentRouter, path);

        this.getAsync("/", this.getTripDocuments);
    }

    private async getTripDocuments(request: Request, response: Response) {
        try {
            const documents = await TripDocument.find();
            response.json({ documents });
        } catch (error) {
            console.error("Error fetching documents:", error);
            response
                .status(StatusCodes.INTERNAL_SERVER_ERROR)
                .json({ error: (error as Error).message });
        }
    }
}
