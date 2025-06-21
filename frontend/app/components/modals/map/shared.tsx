export const GOOGLE_MAPS_API_KEY = "AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0";
export const GOOGLE_MAPS_MAP_ID = "1085473f24433b55"

export const sidePanelContentLayoutId = "sidePanelContent";

export type Optional<T> = T | null;

export function debugLog(message?: any, ...args: any[]) {
    if (import.meta.env.DEV) {
        console.debug("[Debug]", ...[message, ...args]);
    }
}

export function deepCopyPlainObject<T extends object>(source: Optional<T> | undefined): Optional<T> {
    if (typeof source !== "object") return null;
    try {
        return JSON.parse(JSON.stringify(source));
    } catch (error) {
        return null;
    }
}

declare global {
    interface String {
        toTitleCase(): string;
    }
}

String.prototype.toTitleCase = function () {
    return this.toLowerCase()
        .split(" ")
        .map((word) => word ? word.at(0)!.toUpperCase().concat(word.substring(1)) : word)
        .join(" ");
}
