import React, { useState } from 'react';
import { useAppDispatch } from '~/store/hooks';
import Dialog from '../Dialog';
import MapModal from '../modals/map/MapModal';

export default function Map({ open, setOpen }: { open: boolean; setOpen: (val: boolean) => void }) {
	return (
		<>
			<button
				onClick={() => {
					setOpen(true);
				}}
				className="ease-in-out duration-200 transform hover:scale-102
            transition-transform flex-row-center space-x-4 h-full w-full control-shadow p-2 rounded-xl "
			>
				<span className="text-3xl font-bold text-black">Map</span>
			</button>
		</>
	);
}
