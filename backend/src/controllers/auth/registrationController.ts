import User from "../../models/User";
import {StatusCodes} from "http-status-codes";
import bcrypt from "bcryptjs";
import type {Request, Response} from "express";
import {basicCheck } from "./helpers";
import jwt from "jsonwebtoken";
import { AuthUserInfo } from "../../utils/types";

const DEFAULT_PHOTO_URL: string = "https://example.com/default-photo.png";


export const handleRegistration = async (request: Request, response: Response) => {
    try {
        //Check formatting and whatnot
        if (!isRegistrationBodyCorrect(request, response)) return;

        //Get data
        const { username, firstName, lastName, email, password } = request.body;

        //Ensure email and username are unique
        if (!(await isUniquelyIdentifiable(username, email, response))) return;

        //Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        //Create new user and save to db
        const newUser = new User({
            username,
            firstName,
            lastName,
            email,
            password: hashedPassword,
            photo: DEFAULT_PHOTO_URL,
            friends: [],
            trips: [],
        });

        const saved = await newUser.save();
        const userObj = saved.toJSON();
        
        // Remove password from the user object before sending to client
        const { password: _, ...userWithoutPassword } = userObj;

        //TODO refresh token nonsense

        //Generate refresh token
        // const refreshToken = crypto.randomBytes(64).toString('hex');

        //Store refresh token in db

        //Send back refresh token
        // response.cookie('refreshToken', refreshToken, {
        //     httpOnly: true,
        //     secure: true
        // }).status(StatusCodes.CREATED).json({user: userObj});

        const accessToken = jwt.sign(<AuthUserInfo>{
            id: userObj._id.toString(),
            username: newUser.username
        }, process.env.ACCESS_TOKEN_SECRET as string);
        // TODO: check frontend if provided payload is correct
        response.status(StatusCodes.CREATED).json({user: userWithoutPassword, token: accessToken});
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
    return basicCheck((request.body.firstName && request.body.lastName && request.body.password && request.body.email && request.body.username),
            "Invalid request body: missing username, name, password, or email", response)
        && basicCheck((typeof request.body.username === "string"),
            "Invalid request body: username must be a string", response)
        && basicCheck((typeof request.body.firstName === "string"),
            "Invalid request body: first name must be a string", response)
        && basicCheck((typeof request.body.lastName === "string"),
            "Invalid request body: last name must be a string", response)
        && basicCheck((typeof request.body.password === "string"),
            "Invalid request body: password must be a string", response)
        && basicCheck((typeof request.body.email === "string"),
            "Invalid request body: email must be a string", response)
        && basicCheck((/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(request.body.email)),
            "Invalid request body: email must be in the form of <EMAIL>", response);
}

async function hasUniqueUsername(username: string, response: Response) {
    const registeredWithUsername = await User.findOne().where("username").equals(username).select("username");
    if (registeredWithUsername) {
        console.error("Failed to register user: username already taken");
        response.status(StatusCodes.CONFLICT).json({
            error: "Username is already taken. Please try a different username.",
        });
        return false;
    }
    return true;
}

async function hasUniqueEmail(email: string, response: Response) {
    const registeredWithEmail = await User.findOne().where("email").equals(email).select("email");
    if (registeredWithEmail) {
        console.error("Failed to register user: email already registered");
        response.status(StatusCodes.CONFLICT).json({
            error: "Email already registered. Please try logging in instead.",
        });
        return false;
    }
    return true;
}

/**
 * Checks if username and email are unique
 * @param username
 * @param email
 */
async function isUniquelyIdentifiable(username: string, email: string, res: Response) {
    return (await hasUniqueUsername(username, res)) && (await hasUniqueEmail(email, res));
}