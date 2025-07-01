import { useEffect, type RefObject } from 'react';
import type { User } from '~/types/appTypes';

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
 * @description Create user with given parameters
 * @param id
 * @param firstname
 * @param lastname
 * @param email
 * @param password
 */
export const createUser = (_id: string, firstName: string, lastName: string, email: string, password: string): User => {
	return { _id, username: firstName + lastName, friends: [], firstName, lastName, email, password, trips: [] };
};

/**
 * @description Format the message datetime string into proper format
 */
export function formatMessageTimestamp(messageDate: Date | string): string {
	console.log(messageDate);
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
