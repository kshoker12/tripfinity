export type Optional<T> = T | null;

export type AuthUserInfo = {
    id: string;
    username: string;
};

// extend express.Request and Socket to include user info attached by authentication middleware
declare module "express" {
    interface Request {
        userInfo?: AuthUserInfo;
    }
}

declare module "socket.io" {
    interface Socket {
        userInfo?: AuthUserInfo;
    }
}