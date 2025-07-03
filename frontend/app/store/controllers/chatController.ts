import { fetchMessages, sendMessage, updateMessage } from "../slices/chatSlice";
import type { SocketController } from "./controllers";

export default {
    initializations: [
        async (trip, socket, { dispatch }) => {
            dispatch(fetchMessages(trip._id));
        }
    ],
    listeners: {
        'chat:sendable:created': (trip, socket, { dispatch }, message) => {
            console.log('received message');
			dispatch(sendMessage(message));
        },
        'chat:sendable:updated': (trip, socket, { dispatch }, sendable) => {
            console.log('recieved sendable update');
			dispatch(updateMessage(sendable));
        }
    }
} as SocketController;