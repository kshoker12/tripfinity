export type Optional<T> = T | null;

export type ReactSetter<T> = (newValue: T) => void;

declare global {
	interface String {
		toTitleCase(): string;
	}
}