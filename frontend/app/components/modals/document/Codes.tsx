import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectCodes } from '~/store/selectors/documentSelectors';
import {useEffect, useState} from 'react';
import AddCodeDialog from '~/components/modals/document/AddCodeDialog';
import React from 'react';
import { selectTrip } from '~/store/selectors/appSelectors';
import { ViewType, type Code } from '~/types/documentTypes';
import { deletePersonalCode, deleteSharedCode, initPersonalCode, initSharedCode, removeCode } from '~/store/slices/documentSlice';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { registerSnackbarItems } from '~/store/slices/snackbarSlice';
import type { SnackbarItem } from '~/types/snackbarTypes';
import {setModalCloseButtonVisible} from "~/store/slices/modalUISlice";

interface CodesViewProps {
	view: ViewType;
}

function Codes({ view }: CodesViewProps) {
	const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
	const dispatch = useAppDispatch();

	const activeUserId = useAppSelector(selectUserProfile)!._id;
	const trip = useAppSelector(selectTrip)!;

	const addCode = () => {
		setIsAddDialogOpen(true);
	};

	const handleSaveCode = (code: string, name: string) => {
		console.log('Saving code:', code, 'with name:', name);
		const newCode = {
			value: code,
			name: name,
			user_id: activeUserId,
			type: view,
			trip_id: trip?._id,
		};

		if (view === ViewType.Personal) {
			dispatch(initPersonalCode(newCode));
		} else {
			dispatch(initSharedCode(newCode));
		}
	};

	useEffect(() => {
		dispatch(setModalCloseButtonVisible(!isAddDialogOpen));
	}, [dispatch, isAddDialogOpen]);

	// Get correct codes for current view
	const codes = useAppSelector(selectCodes);

	return (
		<>
			{/* Modern Header */}
			<div className="h-full flex flex-col">
				<div className="flex items-center justify-between mb-6">
					<div>
						<h1 className="font-bold text-xl sm:text-2xl lg:text-3xl text-gray-900 mb-1">Codes</h1>
						<p className="text-sm text-gray-600">Store important access codes</p>
					</div>
				</div>
				
				{/* Codes Container - Fixed height */}
				<div className="flex-1 flex flex-col bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
					<div className="flex-1 overflow-y-auto p-6">
						<div className="space-y-2">
							{codes.map(
								(code, index) =>
									((view === code.type && code.type === ViewType.Personal && activeUserId === code.user_id) || (code.type === ViewType.Shared && view === code.type)) && (
										<React.Fragment key={code._id}>
											<Code code={code} view={view} />
											{index < codes.length - 1 && <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>}
										</React.Fragment>
									)
							)}
							
							{/* Empty state */}
							{codes.filter(code => 
								((view === code.type && code.type === ViewType.Personal && activeUserId === code.user_id) || (code.type === ViewType.Shared && view === code.type))
							).length === 0 && (
								<div className="text-center py-8 text-gray-500">
									<p className="text-sm">No codes yet</p>
									<p className="text-xs mt-1">Add your first access code</p>
								</div>
							)}
						</div>
					</div>

					{/* Add Code Button - Fixed at bottom */}
					<div className="p-4 border-t border-gray-100 flex-shrink-0">
						<button 
							className="bg-gradient-to-r from-sage to-emerald-700 hover:from-sage/90 hover:to-emerald-700/90 w-full rounded-xl font-bold text-white text-lg p-4 transition-all duration-200 shadow-sm hover:shadow-md" 
							onClick={addCode}
						>
							+ Add Code
						</button>
					</div>
				</div>
			</div>

			<AddCodeDialog open={isAddDialogOpen} onClose={() => setIsAddDialogOpen(false)} onSave={handleSaveCode} />
		</>
	);
}

interface CodeProps {
	code: Code;
	view: ViewType;
}

/** Individual code for AirBnB etc. **/
function Code({ code, view }: CodeProps) {
	return (
		<div className="relative group bg-gray-50 rounded-lg pl-4 pt-3 pb-3 pr-4 hover:bg-gray-100 transition-colors duration-200">
			<DeleteButton view={view} codeID={code._id} />
			<div className="space-y-2">
				<span className="text-sm text-gray-600 font-medium break-words">{code.name}</span>
				<h2 className="font-bold text-xl text-gray-900 break-words">{code.value}</h2>
			</div>
		</div>
	);
}

interface DeleteButtonProps {
	view: ViewType;
	codeID: string;
}

function DeleteButton({ view, codeID }: DeleteButtonProps) {
	const dispatch = useAppDispatch();
	const codes = useAppSelector(selectCodes);
	const codeToDelete = codes.find(code => code._id === codeID);
	const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

	const handleDeleteClick = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
		e.stopPropagation();
		setShowDeleteConfirm(true);
	};

	const handleConfirmDelete = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
		e.stopPropagation();

		// Show success snackbar
		const successSnackbar: SnackbarItem = {
			id: '',
			type: 'success',
			title: 'Code Deleted',
			message: `"${codeToDelete?.name || 'Code'}" has been removed`,
			icon: '🗑️',
			timeout: 4
		};
		dispatch(registerSnackbarItems([successSnackbar]));

		if (view === ViewType.Personal) {
			dispatch(deletePersonalCode(codeID));
		} else {
			dispatch(deleteSharedCode(codeID));
		}
		setShowDeleteConfirm(false);
	};

	const handleCancelDelete = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
		e.stopPropagation();
		setShowDeleteConfirm(false);
	};

	return (
		<>
			{showDeleteConfirm ? (
				<div className="absolute top-2 right-2 flex items-center space-x-1 z-10">
					<button
						onClick={handleConfirmDelete}
						className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors flex items-center justify-center shadow-md"
						title="Confirm delete"
					>
						<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-[12px] sm:h-[12px]">
							<polyline points="3,6 5,6 21,6"></polyline>
							<path d="M19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"></path>
						</svg>
					</button>
					<button
						onClick={handleCancelDelete}
						className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gray-300 text-gray-600 hover:bg-gray-400 transition-colors flex items-center justify-center shadow-md"
						title="Cancel delete"
					>
						<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-[12px] sm:h-[12px]">
							<line x1="18" y1="6" x2="6" y2="18"></line>
							<line x1="6" y1="6" x2="18" y2="18"></line>
						</svg>
					</button>
				</div>
			) : (
				<button
					onClick={handleDeleteClick}
					className="absolute top-2 right-2 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-transparent opacity-0
                         group-hover:opacity-100 transition-opacity duration-200 ease-in-out
                         flex items-center justify-center hover:bg-gray-300 z-10"
				>
					<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="red" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-[14px] sm:h-[14px]">
						<line x1="18" y1="6" x2="6" y2="18"></line>
						<line x1="6" y1="6" x2="18" y2="18"></line>
					</svg>
				</button>
			)}
		</>
	);
}

export default Codes;
