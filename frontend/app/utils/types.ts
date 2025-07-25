import { type Dispatch, type SetStateAction } from "react";

export type Optional<T> = T | null;

export type ReactSetter<T> = Dispatch<SetStateAction<T>>;

declare global {
	interface String {
		toTitleCase(): string;
	}
}