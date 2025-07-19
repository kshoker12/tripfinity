import type { Request, Response} from 'express';
import User from '../../models/User';
import { StatusCodes } from 'http-status-codes';
import bcrypt from 'bcryptjs';
import { respondToUserLogin} from './helpers';
import {checkBodyContainsElements, checkBodyEmail, checkCondition} from "./inputChecker";


export const handleLogin = async (req: Request, res: Response) => {
	try {
		if (!loginBodySyntaxCheck(req, res)) return;
		const { email, password } = req.body;

		const userDBEntry = await User.findOne({ email }).select('username email password');
		if (!userDBEntry) {
			res.status(StatusCodes.UNAUTHORIZED).json({ error: 'Invalid email or password' });
			return;
		}

		const dbPassword: string = userDBEntry.password as string;
		const passwordMatch: boolean = await bcrypt.compare(password, dbPassword);

		if (!passwordMatch) {
			res.status(StatusCodes.UNAUTHORIZED).json({ error: 'Invalid email or password' });
			return;
		}

		await respondToUserLogin(res, userDBEntry);
	} catch {
		res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: 'Login failed' });
	}
};

function loginBodySyntaxCheck(req: Request, res: Response): boolean {
	return (
		checkBodyContainsElements(
			req.body,
			['email', 'password'],
			res
		) &&
		checkBodyEmail(
			req.body,
			res
		) &&
		checkCondition(
			typeof req.body.password === 'string',
			'Invalid request body: password must be a string',
			res
		)
	);
}
