import React, { useState } from 'react';
import { useAppDispatch } from '~/store/hooks';
import DashboardModal from '../DashboardModal';
import GalleryModal from '../modals/GalleryModal';

export default function Gallery() {
	const [open, setOpen] = useState(false);

	return (
		<>
			<DashboardModal open={open} setOpen={setOpen}>
				<GalleryModal />
			</DashboardModal>
			<button
				onClick={() => {
					setOpen(true);
				}}
				className="ease-in-out duration-200 transform hover:scale-102
            transition-transform flex-row-center space-x-4 h-full w-full control-shadow p-2 rounded-xl bg-gradient-to-br from-purple-600 via-pink-400 to-blue-700"
			>
				<span className="text-3xl font-bold text-white">Gallery</span>
				<i className="fas fa-image text-4xl text-white" />
			</button>
		</>
	);
}
