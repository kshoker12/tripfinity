import type { Optional } from "~/utils/types";
import type { Trip } from "./appTypes";

export enum AuthStatus {
    unauthenticated = "Unauthenticated", 
    loading = "Loading",
    authenticated = "Authenticated",
}

export interface UserState {
    user: Optional<UserProfile>;
    authStatus: {
        name: AuthStatus;
        errorMessage: Optional<string>;
    };
	accessToken: Optional<string>;
	isLoadingProfile: boolean;
}

// This represents the User entity, not the user state.
export interface User {
	_id: string;				// MongoDB ObjectId as a string
	username: string;
	firstName: string;
	lastName: string;
	email: string;
	password: string;
	photo: Optional<string>;	// cover photo URI
	friends: string[];			// list of user ObjectId's
	trips: Trip[];
}

export type UserProfile = Pick<User, '_id' | 'username' | 'firstName' | 'lastName' | 'email' | 'trips'>;

export type RegistrationFormData = Pick<User, 'firstName' | 'lastName' | 'username' | 'email' | 'password'>;

export type LoginFormData = Pick<User, 'email' | 'password'>;
