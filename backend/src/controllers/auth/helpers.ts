import { StatusCodes } from 'http-status-codes';
import {CookieOptions, Response} from 'express';
import {AuthUserInfo} from "../../utils/types";
import jwt, {SignOptions} from "jsonwebtoken";
import {type StringValue} from "ms";
import bcrypt from "bcryptjs";
import * as crypto from "node:crypto";

const defaultCookieOptions = <CookieOptions>{
	httpOnly: true,
	secure: true,
	maxAge: 1000 * 60 * 60 * 24 * 7,
	sameSite: 'none'
};
/**
 * Prints a basic error message to console and responds to client with status 400 and the message
 *
 * Be careful not to expose implementation details in message!
 * @param msg
 * @param response
 */
export const basicError = (msg: string, response: Response) => {
	console.error(msg);
	response.status(StatusCodes.BAD_REQUEST).json({
		error: msg,
	});
};

/**
 * Runs a basic check on condition with error responding built in
 *
 * @param condition
 * @param errMsg
 * @param response
 */
export const basicCheck = (condition: boolean, errMsg: string, response: Response) => {
	if (!condition) {
		basicError(errMsg, response);
		return false;
	}
	return true;
};

/**
 * Generates an access token using the given payload.
 *
 * Access tokens are short-term tokens used for regular authority-needed interactions.
 * These last for just 15 minutes.
 * Best kept in program memory on clientside
 * @param payload
 */
export const generateAccessToken = (payload: AuthUserInfo) =>
	genToken(payload,
		"15m",
		process.env.ACCESS_TOKEN_SECRET as string);

/**
 * Generates a refresh token using the given payload.
 *
 * Refresh tokens are medium-term tokens used to ask the server for a new access token without
 *    relogging in.
 * These last for 15 days.
 * Best kept as an HTTP-only cookie on clientside
 * @param payload
 */
export const generateRefreshToken = (payload: AuthUserInfo) =>
	genToken(payload,
		"15d",
		process.env.REFRESH_TOKEN_SECRET as string);


/**
 * Helper that does the work behind generateRefreshToken and generateAccessToken
 * @param payload
 * @param expiry
 * @param secret
 */
const genToken = (payload: AuthUserInfo, expiry: number | StringValue, secret: string)=> {
	const options: SignOptions = {
		expiresIn: expiry,
		jwtid: crypto.randomUUID(),
		issuer: 'TripFinity'
	}

	// Add some randomness to the payload
	const enhancedPayload = {
		...payload,
		tokenEntropy: crypto.randomBytes(8).toString(), // Add entropy
	};


	return jwt.sign(enhancedPayload, secret, options);
}

/**
 * Contains behavior for responding to user login/registration with necessary tokens, and storing
 * 	refresh token in db
 * @param response
 * @param userDBEntry
 * @param status Status code to respond with
 * @param msg message to include in response
 */
export const respondToUserLogin = async (response: Response, userDBEntry: any, status?: number, msg?: string) => {
	//Create JWTs
	const aui = <AuthUserInfo>{
		id: userDBEntry._id.toString(),
		username: userDBEntry.username,
	}
	const accessToken = generateAccessToken(aui);
	const refreshToken = generateRefreshToken(aui);

	//Send JWT's to user
	//TODO figure out age thing with the cookie vs the jwt
	response.cookie('refresh', refreshToken, defaultCookieOptions);
	response.status(status || StatusCodes.OK).json({
		message: msg || 'Login successful',
		user: userDBEntry.username as string,
		token: accessToken,
	});

	//Store current refresh token with user in DB
	const hashedRefreshToken: string = await bcrypt.hash(refreshToken, 10);
	userDBEntry.set('refreshToken', hashedRefreshToken);
	await userDBEntry.save();
}

/**
 * Clears the refresh cookie on the client's end
 */
export const clearRefreshTokenCookie = (response: Response) => {
	response.clearCookie('refresh', defaultCookieOptions);
}