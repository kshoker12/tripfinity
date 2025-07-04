export type Optional<T> = T | null;

export type AuthUserInfo = {
    id: string;
    username: string;
};

// extend Socket type to include user info object attached by authentication middleware
declare module "socket.io" {
    interface Socket {
        userInfo?: AuthUserInfo;
    }
}