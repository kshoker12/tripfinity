import type { Request, Response } from "express";
import Router from "./Router";
import type APIRouter from "./APIRouter";
import {handleRegistration} from "../controllers/auth/registrationController";
import {handleLogin} from "../controllers/auth/loginController";
import {handleRefresh} from "../controllers/auth/refreshController";

export default class AuthenticationRouter extends Router {
    public constructor(parentRouter: APIRouter, path: string) {
        super(parentRouter, path);

        this.postAsync("/register", this.registerUser);
        this.postAsync("/login", this.loginUser);
        this.postAsync("/refresh", this.refreshToken);
    }

    private async registerUser(request: Request, response: Response) {
        await handleRegistration(request, response);
    }

    private async loginUser(request: Request, response: Response) {
        await handleLogin(request, response);
    }

    private async refreshToken(request: Request, response: Response) {
        await handleRefresh(request, response);
    }

}
