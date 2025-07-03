import {StatusCodes} from "http-status-codes";
import {Response} from "express";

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
}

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
}