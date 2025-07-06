import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

export const handleRefresh = async (req: Request,  res: Response) => {
    //TODO - Just a stub implementation for testing
    res.status(StatusCodes.NOT_IMPLEMENTED).json({ 
        message: "Token refresh not implemented yet" 
    });
}