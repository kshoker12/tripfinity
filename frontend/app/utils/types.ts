export type Optional<T> = T | null;

declare global {
	interface String {
		toTitleCase(): string;
	}
}