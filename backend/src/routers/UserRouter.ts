import type { Request, Response } from "express";
import Router from "./Router";
import type APIRouter from "./APIRouter";
import User from "../models/User";
import { StatusCodes } from "http-status-codes";

export default class UserRouter extends Router {
    public constructor(parentRouter: APIRouter, path: string) {
        super(parentRouter, path);

        this.getAsync("/", this.getAllUsers);
        this.postAsync("/", this.createUser);
        this.getAsync("/search", this.searchUsers);
    }

    private async getAllUsers(request: Request, response: Response) {
        try {
            const users = await User.find().select("-password");
            response.json({ users });
        } catch (error) {
            console.error("Error fetching transactions:", error);
            response
                .status(StatusCodes.INTERNAL_SERVER_ERROR)
                .json({ error: (error as Error).message });
        }
    }

    private async createUser(request: Request, response: Response) {
        try {
            const {
                username,
                firstName,
                lastName,
                email,
                password,
                photo,
                trips = [],
                friends = [],
            } = request.body;

            const newUser = new User({
                username,
                firstName,
                lastName,
                email,
                password,
                photo,
                trips,
                friends,
            });

            const saved = await newUser.save();
            const userObj = saved.toJSON();

            response.status(StatusCodes.CREATED).json({ user: userObj });
        } catch (error) {
            console.error("Error creating user:", error);
            response.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
                error: `Failed to create user: ${(error as Error).message}`,
            });
        }
    }

    private async searchUsers(request: Request, response: Response): Promise<void> {
        try {
            const query = request.query.q?.toString().trim();
            if (!query) {
                response.status(StatusCodes.BAD_REQUEST).json({ error: "Missing search query" });
                return;
            }
            const users = await User.find({
                $or: [
                    { username: new RegExp(query, 'i') },
                ]
            }).limit(10);

            response.json(users);
        } catch (error) {
            console.error("Error searching users:", error);
            response.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: (error as Error).message });
        }
    }
}
