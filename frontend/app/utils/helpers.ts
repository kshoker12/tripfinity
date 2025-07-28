import { useEffect, type RefObject, type SetStateAction } from 'react';
import type { Optional, ReactSetter } from './types';

export function debugLog(message?: any, ...args: any[]) {
	if (import.meta.env.DEV) {
		console.debug('[Debug]', ...[message, ...args]);
	}
}

export function deepCopyPlainObject<T extends object>(source: Optional<T> | undefined): Optional<T> {
	if (typeof source !== 'object') return null;
	try {
		return JSON.parse(JSON.stringify(source));
	} catch (error) {
		return null;
	}
}

String.prototype.toTitleCase = function () {
	return this.toLowerCase()
		.split(' ')
		.map((word) => (word ? word.at(0)!.toUpperCase().concat(word.substring(1)) : word))
		.join(' ');
};

export function wrapReactSetter<T>(
	setValue: ReactSetter<T>,
	callback: (newValue: T, oldValue: T) => boolean | void
) {
	return (action: SetStateAction<T>) => {
		setValue((oldValue: T) => {
			let newValue = action as T;
			if (typeof action === 'function') {
				newValue = (<(value: T) => T>action)(oldValue);
			}
			const abort = callback(newValue, oldValue);
			return abort ? oldValue : newValue;
		});
	};
}

/**
 * @description Handles and tracks outside clicks of a ref
 * @param ref
 * @param handler
 */
export function useOnClickOutside(ref: RefObject<Element | null>, handler: () => void) {
	useEffect(() => {
		function listener(event: Event) {
			if (!ref.current) return;
			const targetNode = event.target as Node;
			if (ref.current.contains(targetNode)) {
				return;
			}
			handler();
		}
		document.addEventListener('mousedown', listener);
		document.addEventListener('touchstart', listener);
		return () => {
			document.removeEventListener('mousedown', listener);
			document.removeEventListener('touchstart', listener);
		};
	}, [ref, handler]);
}

/**
 * @description Format the message datetime string into proper format
 */
export function formatMessageTimestamp(messageDate: Date | string): string {
	const msgDate = typeof messageDate === 'string' ? new Date(messageDate) : messageDate;
	const now = new Date();

	function pacificYMD(date: Date): string {
		return date.toLocaleDateString('en-US', {
			timeZone: 'America/Los_Angeles',
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
		});
	}

	const msgYMD = pacificYMD(msgDate);
	const todayYMD = pacificYMD(now);

	if (msgYMD === todayYMD) {
		return msgDate.toLocaleTimeString('en-US', {
			timeZone: 'America/Los_Angeles',
			hour: 'numeric',
			minute: '2-digit',
			hour12: true,
		});
	}

	const diffMs = now.getTime() - msgDate.getTime();
	const diffDays = diffMs / (1000 * 60 * 60 * 24);

	if (diffDays < 7) {
		return msgDate.toLocaleDateString('en-US', {
			timeZone: 'America/Los_Angeles',
			weekday: 'short',
		});
	}
	return msgDate.toLocaleDateString('en-US', {
		timeZone: 'America/Los_Angeles',
		month: '2-digit',
		day: '2-digit',
		year: 'numeric',
	});
}

/**
 * @description Formatter for the date
 * @param date
 */
export const formatDate = (date: Date): string => {
	return date.toLocaleDateString('en-US', {
		weekday: 'long',
		month: 'long',
		day: 'numeric',
	});
};

/**
 * @description Convert a "HH:mm" (24-hour) time string to "h:mm AM/PM".
 * @param  time
 */
export function toAmPm(time: string) {
	const [hh, mm] = time.split(':');
	let hour = parseInt(hh, 10);
	const suffix = hour >= 12 ? 'PM' : 'AM';
	hour = hour % 12 || 12;
	return `${hour}:${mm} ${suffix}`;
}

/**
 * @description Sorts two time strings in "HH:mm" format.
 * @param timeA
 * @param timeB
 */
export function sortTime(timeA: string, timeB: string) {
	const [aHour, aMinute] = timeA.split(':').map(Number);
	const [bHour, bMinute] = timeB.split(':').map(Number);

	if (aHour !== bHour) {
		return aHour - bHour;
	}
	return aMinute - bMinute;
}

/**
 * Determine if given date is todays date
 * @param dateString - Date string in ISO format (YYYY-MM-DD)
 */
export function isToday(dateString: string): boolean {
	const d = new Date(dateString + 'T00:00:00');
	return d.toDateString() === new Date().toDateString();
}
