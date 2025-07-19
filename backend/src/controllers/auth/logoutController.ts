import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import User from "../../models/User";
import bcrypt from "bcryptjs";
import {clearRefreshTokenCookie, generateAccessToken, respondToUserLogin} from "./helpers";
import jwt from "jsonwebtoken";
import {AuthUserInfo} from "../../utils/types";

export const handleLogout = async (req: Request, res: Response) => {
    try {
        const cookies = req.cookies;

        if (!cookies?.refresh) return res.sendStatus(StatusCodes.NO_CONTENT);
        const refreshToken = cookies.refresh;

        try {
            const tokenUserInfo = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET as string) as AuthUserInfo;
            if (!tokenUserInfo.id || !tokenUserInfo.username) return res.status(StatusCodes.UNAUTHORIZED).json({ error:'Authentication failed'});

            const user = await User.findOne({
                _id: tokenUserInfo.id,
                username: tokenUserInfo.username,
                'refreshToken': { $exists: true }
            }).exec();
            if (!user) {
                // User doesn't exist or isn't logged in. Just tell client to clear cookie
                clearRefreshTokenCookie(res);
                return res.sendStatus(StatusCodes.NO_CONTENT);
            }

            const isValidToken = await bcrypt.compare(refreshToken, user.refreshToken!);
            if (!isValidToken) {
                // We just tell them to clear the cookie as they likely just have an outdated refresh token
                clearRefreshTokenCookie(res);
                return res.sendStatus(StatusCodes.NO_CONTENT);
            }

            //Clear saved token
            User.updateOne(
                { _id: tokenUserInfo.id },
                { $unset: { refreshToken: '' } }
            );
            clearRefreshTokenCookie(res);
            return res.sendStatus(StatusCodes.NO_CONTENT);
        } catch {
            return res.status(StatusCodes.UNAUTHORIZED).json({ error:'Invalid refresh token'});
        }

    } catch {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: 'Login failed' });
    }
};