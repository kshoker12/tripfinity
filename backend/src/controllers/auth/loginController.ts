import type {Request, Response} from "express";
import User from "../../models/User";
import {StatusCodes} from "http-status-codes";
import bcrypt from "bcryptjs";
import {basicCheck} from "./helpers";
import jwt from "jsonwebtoken";
import { AuthUserInfo } from "../../utils/types";


export const handleLogin = async (req: Request, res: Response) => {
    try {
        if (!loginBodySyntaxCheck(req, res)) return;
        const {email, password} = req.body;

        const userDBEntry = await User.findOne({email}).select("username email password");
        if (!userDBEntry) {
            res.status(StatusCodes.UNAUTHORIZED).json({error: "Invalid email or password"});
            return;
        }

        const dbPassword: string = (userDBEntry.password as string);
        const passwordMatch: boolean = await bcrypt.compare(password, dbPassword);
        
        if (!passwordMatch) {
            res.status(StatusCodes.UNAUTHORIZED).json({error: "Invalid email or password"});
            return;
        }

        // TODO send refresh token to user (! make sure JWT sign an AuthUserInfo object !)
        // const accessToken = jwt.sign(
        //     {"username": userDBEntry.username},
        //     process.env.ACCESS_TOKEN_SECRET as string,
        //     {expiresIn: "15m"}
        // );
        // const refreshToken = jwt.sign(
        //     {"username": userDBEntry.username},
        //     process.env.REFRESH_TOKEN_SECRET as string,
        //     {expiresIn: "15d"}
        // );

        const accessToken = jwt.sign(<AuthUserInfo>{
            id: userDBEntry._id.toString(),
            username: userDBEntry.username
        }, process.env.ACCESS_TOKEN_SECRET as string);
        res.status(StatusCodes.OK).json({
            message: "Login successful",
            user: (userDBEntry.username as string),
            token: accessToken
        });
    } catch {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({error: "Login failed"});
    }
}

function loginBodySyntaxCheck(req: Request, res: Response): boolean {
    return basicCheck((req.body.password && req.body.email),
            "Invalid request body: missing email or password", res)
        && basicCheck((typeof req.body.email === "string"),
            "Invalid request body: email must be a string", res)
        && basicCheck((typeof req.body.password === "string"),
            "Invalid request body: password must be a string", res)
        && basicCheck((/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(req.body.email)),
            "Invalid request body: email must be in the form of <EMAIL>", res);;
}