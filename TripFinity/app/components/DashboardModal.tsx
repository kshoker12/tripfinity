import { useState, useEffect, type ReactNode, useMemo, type JSX } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectModalState } from '~/store/selectors/appSelectors';
import { setModalState } from '~/store/slices/appSlice';
import { ModalState } from '~/types/appTypes';
import ChatModal from './modals/ChatModal';
import BudgetModal from './modals/BudgetModal';
import GalleryModal from './modals/GalleryModal';
import DocumentModal from './modals/DocumentModal';
import MapModal from './modals/MapModal';
import ItinerariesModal from './modals/ItinerariesModal';

export default function DashboardModal() {
    const modalState = useAppSelector(selectModalState);
    const dispatch = useAppDispatch();

    const ActiveComponent = useMemo(()=>{
        return () => {
            switch (modalState) {
                case ModalState.CHAT:
                    return <ChatModal/>;
                case ModalState.BUDGET: 
                    return <BudgetModal/>;
                case ModalState.GALLERY:
                    return <GalleryModal/>;
                case ModalState.DOCUMENT: 
                    return <DocumentModal/>
                case ModalState.MAP: 
                    return <MapModal/>
                case ModalState.ITINERARIES: 
                    return <ItinerariesModal/>
            }
        }
        
    }, [modalState]);

	return (
		modalState !== ModalState.IDLE && (
            <div className="absolute ease-out flex flex-col items-center animate-fadeDown z-50 bg-gray-100 shadow-md rounded-2xl overflow-hidden shadow-black">
                <button className="self-end p-2" onClick={() => {
                    dispatch(setModalState(ModalState.IDLE));
                }}>
                    <i className="fas fa-x text-lg text-black" />
                </button>
                <ActiveComponent/>
            </div>
		)
	);
}
