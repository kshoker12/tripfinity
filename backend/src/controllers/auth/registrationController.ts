import User from '../../models/User';
import { StatusCodes } from 'http-status-codes';
import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import {respondToUserLogin} from './helpers';
import {
	checkBodyContainsElements,
	checkBodyEmail,
	checkCondition,
	checkStringLengthBounds,
	checkWhitelistedCharacters
} from "./inputChecker";

const DEFAULT_PHOTO_URL: string = 'https://example.com/default-photo.png';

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

		const savedUser = (await newUser.save()).toJSON();

		// Remove password from the user object before sending to client
		const { password: _, ...userWithoutPassword } = savedUser;
		await respondToUserLogin(response, userWithoutPassword, StatusCodes.CREATED, 'Registration successful');
	} catch (error) {
		console.error('Error creating user:', error);
		response.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
			error: `Failed to register user`,
		});
	}
};

function isRegistrationBodyCorrect(request: Request, response: Response): boolean {
	return (
		checkBodyContainsElements(
			request.body,
			['username', 'firstName', 'lastName', 'email', 'password'],
			response
		) &&
		checkAllParamsAreStrings(request, response) &&
		checkParamLengths(request, response) &&
		checkBodyEmail(
			request.body,
			response
		) &&
		checkWhitelistedCharacters(
			request.body.username,
			/^[a-zA-Z0-9._%+-]*$/,
			"Invalid request body: username must only contain alphanumeric characters, periods, underscores, dashes, and percent signs",
			response
		) &&
		checkWhitelistedCharacters(
			request.body.firstName,
			/^[a-zA-Z! ]*$/,
			"Invalid request body: first name must only contain alphanumeric characters, exclamations, and spaces",
			response
		) &&
		checkWhitelistedCharacters(
			request.body.lastName,
			/^[a-zA-Z! ]*$/,
			"Invalid request body: last name must only contain alphanumeric characters, exclamations, and spaces",
			response
		)
	);
}

async function hasUniqueUsername(username: string, response: Response) {
	const registeredWithUsername = await User.findOne()
		.where('username')
		.equals(username)
		.select('username');
	if (registeredWithUsername) {
		console.error('Failed to register user: username already taken');
		response.status(StatusCodes.CONFLICT).json({
			error: 'Username is already taken. Please try a different username.',
		});
		return false;
	}
	return true;
}

async function hasUniqueEmail(email: string, response: Response) {
	const registeredWithEmail = await User.findOne().where('email').equals(email).select('email');
	if (registeredWithEmail) {
		console.error('Failed to register user: email already registered');
		response.status(StatusCodes.CONFLICT).json({
			error: 'Email already registered. Please try logging in instead.',
		});
		return false;
	}
	return true;
}

/**
 * Checks if username and email are unique
 * @param username
 * @param email
 * @param res
 */
async function isUniquelyIdentifiable(username: string, email: string, res: Response) {
	return (await hasUniqueUsername(username, res)) && (await hasUniqueEmail(email, res));
}


function checkAllParamsAreStrings(request: Request, response: Response) {
	return (
		checkCondition(
			typeof request.body.username === 'string',
			'Invalid request body: username must be a string',
			response
		) &&
		checkCondition(
			typeof request.body.firstName === 'string',
			'Invalid request body: first name must be a string',
			response
		) &&
		checkCondition(
			typeof request.body.lastName === 'string',
			'Invalid request body: last name must be a string',
			response
		) &&
		checkCondition(
			typeof request.body.password === 'string',
			'Invalid request body: password must be a string',
			response
		)
	);
}

function checkParamLengths(request: Request, response: Response) {
	return (
		checkStringLengthBounds(
			request.body.password,
			5,
			50,
			"Invalid request body: password must be between 5 and 50 characters long",
			response
		) &&
		checkStringLengthBounds(
			request.body.username,
			3,
			20,
			"Invalid request body: username must be between 3 and 20 characters long",
			response
		) &&
		checkStringLengthBounds(
			request.body.firstName,
			1,
			20,
			"Invalid request body: first name must be between 1 and 20 characters long",
			response
		) &&
		checkStringLengthBounds(
			request.body.lastName,
			1,
			20,
			"Invalid request body: last name must be between 1 and 20 characters long",
			response
		)
	);
}
