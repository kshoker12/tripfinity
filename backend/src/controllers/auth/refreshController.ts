import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import User from "../../models/User";
import bcrypt from "bcryptjs";
import {generateAccessToken } from "./helpers";
import jwt from "jsonwebtoken";
import {AuthUserInfo} from "../../utils/types";

export const handleRefresh = async (req: Request, res: Response) => {
	try {
		const cookies = req.cookies;

		if (!cookies?.refresh) return res.status(StatusCodes.UNAUTHORIZED).json({ error: 'Authentication failed' });
		const refreshToken = cookies.refresh;

		try {
			const tokenUserInfo = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET as string) as AuthUserInfo;
			if (!tokenUserInfo.id || !tokenUserInfo.username) return res.status(StatusCodes.UNAUTHORIZED).json({ error:'Authentication failed'});

			const user = await User.findOne({
				_id: tokenUserInfo.id,
				username: tokenUserInfo.username,
				'refreshToken': { $exists: true }
			}).exec();
			if (!user) return res.status(StatusCodes.UNAUTHORIZED).json({ error:'Authentication failed'});

			const isValidToken = await bcrypt.compare(refreshToken, user.refreshToken!);
			if (!isValidToken) {
				return res.status(StatusCodes.UNAUTHORIZED).json({ error:'Authentication failed'});
			}

			const accessToken = generateAccessToken(<AuthUserInfo>{
				id: user._id.toString(),
				username: user.username
			});

			res.status(StatusCodes.OK).json({ token: accessToken })

		} catch {
			return res.status(StatusCodes.UNAUTHORIZED).json({ error:'Authentication failed'});
		}

	} catch {
		res.sendStatus(StatusCodes.INTERNAL_SERVER_ERROR);
	}
};