import User from "../schemas/User";
import type { SocketController } from "./controllers";

export default {
    general: {
        "user:create": async (server, socket, ...args) => {
            console.log("user:create received");

            const userData = args[0];
            try {
                const newUser = new User(userData);
                const saved = await newUser.save();

                server.emit("user:added", saved);

                socket.emit("user:create:success", saved);
            } catch (error) {
                console.error("Error creating user:", error);
                socket.emit("user:create:error", error);
            }
        }
    }
}  as SocketController;
