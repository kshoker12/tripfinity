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
