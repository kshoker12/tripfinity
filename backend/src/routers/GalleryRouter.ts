import type { Request, Response } from "express";
import Router from "./Router";
import type APIRouter from "./APIRouter";
import GalleryImage from "../models/Gallery/GalleryImage";
import { StatusCodes } from "http-status-codes";

export default class GalleryRouter extends Router {
    public constructor(parentRouter: APIRouter, path: string) {
        super(parentRouter, path);

        this.getAsync("/", this.getGalleryImages);
    }

    private async getGalleryImages(request: Request, response: Response) {
        try {
            const images = await GalleryImage.find();
            response.json({ images });
        } catch (error) {
            console.error("Error fetching images:", error);
            response
                .status(StatusCodes.INTERNAL_SERVER_ERROR)
                .json({ error: (error as Error).message });
        }
    }
}
