import Router from "./Router";
import type APIRouter from "./APIRouter";

export default class MapRouter extends Router {
    public constructor(parentRouter: APIRouter, path: string) {
        super(parentRouter, path);
    }
}
