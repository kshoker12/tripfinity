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
export const createUser = (id: number, firstname: string, lastname: string, email: string, password: string): User => {
	return { id, firstname, lastname, email, password, trips: [] };
};

/**
 * formatMessageTimestamp()
 *
 * - If `messageDate` is the same calendar‐day (in Pacific Time) as “now” → show local time (e.g. “4:35 PM”).
 * - Else if it was sent within the last 7 days → show the weekday (e.g. “Tue” or “Tuesday”).
 * - Otherwise → show the full date (e.g. “06/04/2025”).
 *
 * All comparisons and formatting are done in America/Los_Angeles (“Pacific Time”).
 */
export function formatMessageTimestamp(messageDate: Date | string): string {
	// 1. Ensure we have a Date object
	const msgDate = typeof messageDate === 'string'
	  ? new Date(messageDate)
	  : messageDate;
	const now = new Date();
  
	// 2. Build a helper that returns a normalized “YYYY‐MM‐DD” string in Pacific Time
	function pacificYMD(date: Date): string {
	  // toLocaleDateString with year/month/day in fixed 2‐digit padding
	  return date.toLocaleDateString('en-US', {
		timeZone: 'America/Los_Angeles',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
	  });
	}
  
	const msgYMD = pacificYMD(msgDate);
	const todayYMD = pacificYMD(now);
  
	// 3. Case #1: Same calendar day in Pacific → show “h:mm AM/PM”
	if (msgYMD === todayYMD) {
	  return msgDate.toLocaleTimeString('en-US', {
		timeZone: 'America/Los_Angeles',
		hour: 'numeric',
		minute: '2-digit',
		hour12: true,
	  });
	}
  
	// 4. Calculate raw millisecond difference
	const diffMs = now.getTime() - msgDate.getTime();
	const diffDays = diffMs / (1000 * 60 * 60 * 24);
  
	// 5. Case #2: Within the last 7 days → show weekday
	if (diffDays < 7) {
	  // e.g. "Mon", "Tue", … or you could use `weekday: 'long'` for full names
	  return msgDate.toLocaleDateString('en-US', {
		timeZone: 'America/Los_Angeles',
		weekday: 'short',
	  });
	}
  
	// 6. Case #3: Anything older than 7 days → show full date MM/DD/YYYY
	return msgDate.toLocaleDateString('en-US', {
	  timeZone: 'America/Los_Angeles',
	  month: '2-digit',
	  day: '2-digit',
	  year: 'numeric',
	});
  }

  /**
 * Given an array of { userId, reaction } objects,
 * return a mapping from reaction → count.
 */
export function tallyReactions(
	reactions: { userId: string; reaction: string }[]
  ): Record<string, number> {
	return reactions.reduce<Record<string, number>>((counts, { reaction }) => {
	  counts[reaction] = (counts[reaction] || 0) + 1;
	  return counts;
	}, {});
  }