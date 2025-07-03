import { io, Socket } from 'socket.io-client';
import type { Optional } from '~/utils/types';

const socketUrl = import.meta.env.VITE_SOCKET_URL;

export type SocketAcknowledgementResponse<T> = {
	data?: T;
	error?: string;
};

// Singleton socket manage
class SocketManager {
	private _socket: Optional<Socket>;

	constructor() {
		this._socket = null;
	}

	public connect(onConnect?: (socket: Socket) => void) {
		if (!socketUrl) {
			throw new Error("Missing socket URL.");
		}

		this._socket = io(socketUrl, {
			auth: {
				token: localStorage.getItem("accessToken") ?? "",
			}
		});

		this._socket.on("connect_error", (error: any) => {
			console.error("Failed to connect to socket:", error.message);
		});

		this._socket.once("connect", () => {
			console.log(`📡 Connected to socket as ${this._socket!.id}`);
			onConnect?.call(undefined, this._socket!);
		});
	}

	public disconnect(onDisconnect?: () => void) {
		if (!this._socket) return;
		this._socket.on("disconnect", () => {
			console.log(`⛓️‍💥 Disconnected socket '${this._socket!.id}'.`);
			onDisconnect?.apply(undefined);
		});
		this._socket.disconnect();
		this._socket = null;
	}

	public emit(event: string, ...args: any[]): SocketManager {
		if (!this._socket) {
			throw new Error("Socket is not connected");
		}
		this._socket.emit(event, ...args);
		return this;
	}

	public async emitWithAcknowledgement<T>(
		event: string, timeout: number, ...args: any[]
	) {
		if (!this._socket) {
			throw new Error("Socket is not connected");
		}
		let response: SocketAcknowledgementResponse<T>;
		try {
			response = (await this._socket.timeout(timeout * 1000)
				.emitWithAck(event, ...args));
		} catch (_) {
			throw new Error("Emit with acknowledgement timed out.");
		}
		if (response.error) {
			throw new Error(response.error);
		}
		return response.data!;
	}

	public on(event: string, listener: (...args: any[]) => void) {
		if (!this._socket) {
			throw new Error("Socket is not connected");
		}
		this._socket.on(event, listener);
		return this;
	}

	public once(event: string, listener: (...args: any[]) => void) {
		if (!this._socket) {
			throw new Error("Socket is not connected");
		}
		this._socket.once(event, listener);
		return this;
	}

	public off(event: string) {
		if (!this._socket) return;
		this._socket.off(event);
		return this;
	}

	public get socket(): Optional<Socket> {
		// simply expose this field for now rather than writing a whole wrapper
		return this._socket;
	}

}

export const socketManager = new SocketManager();
