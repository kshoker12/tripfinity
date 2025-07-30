import { StatusCodes } from 'http-status-codes';
import { Response } from 'express';

/**
 * Prints a basic error message to console and responds to client with status 400 and the message
 *
 * Be careful not to expose implementation details in message!
 * @param msg
 * @param response
 */
export const basicError = (msg: string, response?: Response) => {
    console.error("Request rejected with reason:\n\t", msg);
    response && response.status(StatusCodes.BAD_REQUEST).json({
        error: msg,
    });
};

/**
 * Runs a basic check on the condition with error responding built in
 *
 * @param condition
 * @param errMsg
 * @param response
 *
 * @post Returns false if condition is not met, otherwise returns true
 *        If response is specified, responds to the client with 400 error on failure.
 */
export const checkCondition = (condition: boolean, errMsg: string, response?: Response) => {
    if (!condition) {
        basicError(errMsg || "Invalid request body", response);
        return false;
    }
    return true;
};

/**
 * Uses provided function to check request body and automatically responds to client on failure.
 *
 * @param predicate
 * @param pInput
 * @param errMsg
 * @param response
 *
 * @post Returns false if predicate is not met, otherwise returns true
 *        If response is specified, responds to the client with 400 error on failure.
 */
export const checkPredicate = (predicate: (arg0: any) => boolean, pInput: any, errMsg: string, response?: Response) => {
    const result = predicate(pInput);
    if (!result) {
        basicError(errMsg, response);
        return false;
    }
    return true;
}

/**
 * Runs a set of checks to make sure that:
 *  - the body contains an email component
 *  - the email is a string
 *  - the email is formatted correctly
 *
 * @post Returns false if conditions are not met, otherwise returns true
 *        If response is specified, responds to the client with 400 error on failure.
 */
export const checkBodyEmail = (reqBody: any, response?: Response) => {
    return checkCondition(
        reqBody.email,
        'Invalid request body: missing email',
        response
    ) && checkCondition(
        typeof reqBody.email === 'string',
        'Invalid request body: email must be a string',
        response
    ) && checkCondition(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(reqBody.email),
        'Invalid request body: email must be in the form of [name]@[domain].[suffix]',
        response
    );
}

/**
 * Checks to make sure all elements specified are in the request body
 *
 * Does not check the types of the elements
 * @param reqBody
 * @param elements
 * @param response
 *
 * @post Returns false if check fails, otherwise returns true
 *        If response is specified, responds to the client with 400 error on failure.
 */
export const checkBodyContainsElements = (reqBody: any, elements: string[], response?: Response) => {
    const missingElements = elements.filter(element => !reqBody[element]);

    return checkCondition(
        missingElements.length === 0,
        `Invalid request body: missing ${missingElements.join(', ')}`,
        response
    );
}

/**
 * Checks to make sure a string's length is within the specified bounds
 *
 * @param str
 * @param min
 * @param max
 * @param errMsg
 * @param response
 *
 * @post Returns false if check fails, otherwise returns true
 *        If response is specified, responds to the client with 400 error on failure.
 */
export const checkStringLengthBounds = (str: string, min: number, max: number, errMsg: string, response?: Response) => {
    return checkPredicate(
        (str) => {
            return str.length >= min && str.length <= max;
        },
        str, errMsg, response
    );
}

/**
 * Checks a whitelist to see if str matches it.
 * Whitelist is a regular expression that should be formatted as:
 *    /^[permitted characters]*$/
 * @param str
 * @param whitelist
 * @param errMsg
 * @param response
 *
 * @post Returns false if check fails, otherwise returns true
 *        If response is specified, responds to the client with 400 error on failure.
 */
export const checkWhitelistedCharacters = (str: string, whitelist: RegExp, errMsg: string, response?: Response) => {
    return checkPredicate(
        (str) => {
            return whitelist.test(str);
        },
        str, errMsg, response
    );
}

export class MissingRequiredFieldError extends Error {
    constructor(fieldName?: string) {
        const message = fieldName ?
            `Missing required field: ${fieldName}` :
            'Missing required field';
        super(message);
    }
}