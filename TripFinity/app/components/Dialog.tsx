import React, { useRef, type ReactNode } from 'react';
import { useOnClickOutside } from '../utils/helpers';

interface DialogProps {
	open: boolean;
	setOpen: (open: boolean) => void;
	children: ReactNode;
}

export default function Dialog({ open, setOpen, children }: DialogProps) {
	const dialogRef = useRef(null);

	useOnClickOutside(dialogRef, () => {
		if (open) setOpen(false);
	});

	return (
		open && (
			<>
				<div className="fixed inset-0 bg-black/20 backdrop-blur-sm" />
				<div
					style={{ zIndex: 999 }}
					ref={dialogRef}
					className="fixed
                    animate-fadeDown  ease-out
                    flex flex-col
                    top-1/2 left-1/2
                    -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl shadow-gray-600 shadow-md bg-white "
				>
					<button className="self-end" onClick={() => setOpen(false)}>
						<i className="fas fa-x text-lg text-gray-800 hover:opacity-50 ease-in-out duration-500 mr-4 mt-2" />
					</button>
					{children}
				</div>
			</>
		)
	);
}
