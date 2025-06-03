import React, { useState } from 'react';
import DashboardModal from '../DashboardModal';
import { useAppDispatch } from '~/store/hooks';
import { setModalState } from '~/store/slices/appSlice';
import { ModalState } from '~/types/appTypes';

export default function Chat() {
	const dispatch = useAppDispatch();

	return (
		<>
			<button onClick={() => dispatch(setModalState(ModalState.CHAT))} className="h-full w-full border-black border p-2 rounded-xl">
				Chat 
			</button>
		</>
		
	);
}
