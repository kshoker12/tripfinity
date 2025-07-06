import { io, Socket } from 'socket.io-client';
import type { Optional } from '~/utils/types';

const socketUrl = import.meta.env.VITE_SOCKET_URL;

export type SocketAcknowledgementResponse<T> = {
	data?: T;
	error?: string;
};

export class SocketManager {
	private _socket: Socket;

	public constructor() {
		if (!socketUrl) {
			throw new Error("Missing socket URL.");
		}
		this._socket = io(socketUrl, {
			auth: SocketManager.getCachedAccessToken,
			autoConnect: false
		});
		this._socket.on("connect_error", (error: any) => {
			console.error("Socket connect error:", error.message);
		});
	}

	private static getCachedAccessToken(callback: (data: object) => void) {
		const accessToken = localStorage.getItem("accessToken");
		callback({ token: accessToken });
	}

	public connect(onConnect?: (socket: Socket) => void) {
		if (this._socket.connected) return;

		this._socket.connect();
		this._socket.once("connect", () => {
			console.log(`📡 Connected to socket server as ${this._socket.id}`);
			onConnect?.(this._socket);
		});
	}

	public disconnect(onDisconnect?: () => void) {
		if (!this._socket.connected) return;
		
		this._socket.once("disconnect", () => {
			console.log("⛓️‍💥 Disconnected socket.");
			onDisconnect?.();
		});
		this._socket.disconnect();
	}

	public emit(event: string, ...args: any[]): SocketManager {
		this._socket.emit(event, ...args);
		return this;
	}

	public async emitWithCallback<T>(event: string, timeout: number, ...args: any[]) {
		let response: SocketAcknowledgementResponse<T>;
		try {
			response = (await this._socket.timeout(timeout * 1000)
				.emitWithAck(event, ...args));
		} catch {
			throw new Error(`Emit with callback timed out (${timeout}s).`);
		}
		if (response.error) {
			throw new Error(response.error);
		}
		return response.data!;
	}

	public on(event: string, listener: (...args: any[]) => void) {
		this._socket.on(event, listener);
		return this;
	}

	public once(event: string, listener: (...args: any[]) => void) {
		this._socket.once(event, listener);
		return this;
	}

	public off(event: string) {
		this._socket.off(event);
		return this;
	}

	public get socket() {
		// simply expose this field for now rather than writing a full wrapper
		return this._socket;
	}

	public get connected() {
		return this._socket.connected;
	}

}

export default new SocketManager();
