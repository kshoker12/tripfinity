import type { Request, Response } from "express";
import Router from "./Router";
import type APIRouter from "./APIRouter";
import Message from "../models/Chat/Message";
import { StatusCodes } from "http-status-codes";

export default class ChatRouter extends Router {
    public constructor(parentRouter: APIRouter, path: string) {
        super(parentRouter, path);

        this.getAsync("/", this.getMessages);
    }

    private async getMessages(request: Request, response: Response) {
        try {
            const messages = await Message.find();
            response.json({ messages });
        } catch (error) {
            console.error("Error fetching messages:", error);
            response
                .status(StatusCodes.INTERNAL_SERVER_ERROR)
                .json({ error: (error as Error).message });
        }
    }
}
