import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectCodes } from '~/store/selectors/documentSelectors';
import { useState } from 'react';
import AddCodeDialog from '~/components/modals/document/AddCodeDialog';
import React from 'react';
import { selectTrip } from '~/store/selectors/appSelectors';
import { ViewType, type Code } from '~/types/documentTypes';
import { deletePersonalCode, deleteSharedCode, initPersonalCode, initSharedCode, removeCode } from '~/store/slices/documentSlice';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { registerSnackbarItems } from '~/store/slices/snackbarSlice';
import type { SnackbarItem } from '~/types/snackbarTypes';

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

	// Get correct codes for current view
	const codes = useAppSelector(selectCodes);

	return (
		<>
			<h1 className="font-sans font-bold text-base sm:text-lg lg:text-xl mb-2 sm:mb-3 lg:mb-4">Codes</h1>
			<div className="flex-column panel-shadow w-full h-full rounded-lg sm:rounded-xl p-2 sm:p-3 lg:p-4 relative">
				<div className="overflow-y-auto flex-1 pr-1 sm:pr-2 mb-12 sm:mb-14 lg:mb-16 space-y-1 sm:space-y-2">
					{codes.map(
						(code, index) =>
							((view === code.type && code.type === ViewType.Personal && activeUserId === code.user_id) || (code.type === ViewType.Shared && view === code.type)) && (
								<React.Fragment key={code._id}>
									<Code code={code} view={view} />
									{index < codes.length - 1 && <hr className="border-gray-600 border-0.5" />}
								</React.Fragment>
							)
					)}
				</div>

				<div className="absolute bottom-2 sm:bottom-3 lg:bottom-4 left-2 sm:left-3 lg:left-4 right-2 sm:right-3 lg:right-4">
					<button className="bg-sage/80 hover:bg-sage w-full rounded-lg sm:rounded-xl font-bold text-white text-xl sm:text-2xl lg:text-3xl p-2 sm:p-3 transition-colors" onClick={addCode}>
						+
					</button>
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
		<div className="relative group flex-column w-full h-[40px] sm:h-[45px] lg:h-[50px] justify-between p-1 sm:p-2">
			<DeleteButton view={view} codeID={code._id} />
			<span className="text-xs sm:text-sm lg:text-base">{code.name}</span>
			<h2 className="font-bold text-lg sm:text-xl lg:text-2xl">{code.value}</h2>
			{/*<button className="bg-[#121212] text-white rounded-xl p-2 text-sm">Add/Remove People</button>*/}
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
				<div className="absolute top-0 right-0 flex items-center space-x-1 z-10">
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
					className="absolute top-0 right-0 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-transparent opacity-0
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
