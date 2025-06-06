import { useState, useEffect, type ReactNode, useMemo, type JSX } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import MapModal from './map/MapModal';

export default function Modal({ open, setOpen }: { open: boolean; setOpen: (val: boolean) => void }) {
	return (
		open && (
			<div className="absolute inset-5 top-15 ease-out flex flex-col items-center animate-fadeDown z-50 bg-gray-100 shadow-md rounded-2xl overflow-hidden shadow-black">
				<button
					className="self-end p-2"
					onClick={() => {
						setOpen(false);
					}}
				>
					<i className="fas fa-x text-lg text-black" />
				</button>
				<MapModal />
			</div>
		)
	);
}
