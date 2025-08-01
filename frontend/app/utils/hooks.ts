import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

export function useOutsideClick(callback: () => void, refs: RefObject<HTMLElement | null>[]) {
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			const clickedElement = event.target as Node;
			const isOutsideAllRefs = refs.every(ref => 
				!ref.current || !ref.current.contains(clickedElement)
			);
			
			if (isOutsideAllRefs) {
				callback();
			}
		};

		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [callback, refs]);
}

export function useOutsideClickSingle(callback: () => void) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (ref.current && !ref.current.contains(event.target as Node)) {
				callback();
			}
		};

		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [callback]);

	return ref;
}
