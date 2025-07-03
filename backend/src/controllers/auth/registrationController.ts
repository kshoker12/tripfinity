import User from "../../models/User";
import {StatusCodes} from "http-status-codes";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import type {Request, Response} from "express";

const DEFAULT_PHOTO_URL: string = "https://example.com/default-photo.png";


export const handleRegistration = async (request: Request, response: Response) => {
    try {
        //Check formatting and whatnot
        if (!isRegistrationBodyCorrect(request, response)) return;

        //Get data
        const { username, name, email, password } = request.body;

        //Ensure email is unique
        const registeredWithEmail = await User.findOne().where("email").equals(email).select("email");
        if (registeredWithEmail) {
            console.error("Failed to register user: email already registered");
            response.status(StatusCodes.CONFLICT).json({
                error: "Email already registered. Please try logging in instead.",
            });
        }

        //Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        //Create new user and save to db
        const newUser = new User({
            username,
            name,
            email,
            password: hashedPassword,
            photo: DEFAULT_PHOTO_URL,
            trips: [],
            friends: [],
        });

        const saved = await newUser.save();
        const userObj = saved.toJSON();

        //TODO JWT token nonsense

        //Generate refresh token
        const refreshToken = crypto.randomBytes(64).toString('hex');

        //Store refresh token in db

        //Send back refresh token
        // response.cookie('refreshToken', refreshToken, {
        //     httpOnly: true,
        //     secure: true
        // }).status(StatusCodes.CREATED).json({user: userObj});

        response.status(StatusCodes.CREATED).json({user: userObj});
    } catch (error) {
        console.error("Error creating user:", error);
        response
            .status(StatusCodes.INTERNAL_SERVER_ERROR)
            .json({
                error: `Failed to register user`,
            });
    }
}

function isRegistrationBodyCorrect(request: Request, response: Response): boolean {
    const basicError = (msg: string) => {
        console.error(msg);
        response.status(StatusCodes.BAD_REQUEST).json({
            error: msg,
        });
    }

    //Check request to ensure proper fields exist
    if (!request.body.name || !request.body.password || !request.body.email || !request.body.username) {
        basicError("Invalid request body: missing username, name, password, or email");
        return false;
    }

    //Check types
    if (typeof request.body.username !== "string") {
        basicError("Invalid request body: username must be a string");
        return false;
    }
    if (typeof request.body.name !== "string") {
        basicError("Invalid request body: name must be a string");
        return false;
    }
    if (typeof request.body.password !== "string") {
        basicError("Invalid request body: password must be a string");
        return false;
    }
    if (typeof request.body.email !== "string") {
        basicError("Invalid request body: email must be a string");
        return false;
    }

    //Check email formatting
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(request.body.email)) {
        basicError("Invalid request body: email must be in the form of <EMAIL>");
        return false;
    }

    return true;
}