import type { Request, Response } from "express";
import Router from "./Router";
import type APIRouter from "./APIRouter";
import Transaction from "../models/Budget/Transaction";
import { StatusCodes } from "http-status-codes";

export default class BudgetRouter extends Router {
    public constructor(parentRouter: APIRouter, path: string) {
        super(parentRouter, path);

        this.getAsync("/", this.getAllTransactions);
    }

    private async getAllTransactions(request: Request, response: Response) {
        try {
            const transactions = await Transaction.find().populate(
                "sender_id receiver_id trip_id"
            );
            response.json({ transactions });
        } catch (error) {
            console.error("Error fetching transactions:", error);
            response
                .status(StatusCodes.INTERNAL_SERVER_ERROR)
                .json({ error: (error as Error).message });
        }
    }
}
