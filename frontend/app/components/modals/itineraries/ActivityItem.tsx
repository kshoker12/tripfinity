import React, { useState, useRef, useEffect } from 'react';
import { BedIcon, UtensilsIcon, LandmarkIcon, ShoppingBagIcon, CarIcon, MapIcon, MoreVerticalIcon, ClockIcon, TrashIcon, XIcon, EditIcon } from 'lucide-react';
import { formatMessageTimestamp, toAmPm } from '~/utils/helpers';
import { ActivityType, type Activity } from '~/types/itinerariesTypes';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { deleteActivity, removeActivity } from '~/store/slices/itinerariesSlice';
import { selectCurrentDay } from '~/store/selectors/itinerariesSelectors';
import { registerSnackbarItems } from '~/store/slices/snackbarSlice';
import type { SnackbarItem } from '~/types/snackbarTypes';

export interface ActivityItemProps {
	activity: Activity;
	onEditActivity?: (activity: Activity) => void;
}

export const ActivityItem = ({ activity, onEditActivity }: ActivityItemProps) => {
	const [menuOpen, setMenuOpen] = useState(false);
	const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
	const menuRef = useRef<HTMLDivElement>(null);
	const dispatch = useAppDispatch();
	const currentDay = useAppSelector(selectCurrentDay);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
				setMenuOpen(false);
				setShowDeleteConfirm(false);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	const handleDeleteClick = () => {
		setShowDeleteConfirm(true);
		setMenuOpen(false);
	};

	const handleEditClick = () => {
		if (onEditActivity) {
			onEditActivity(activity);
		}
		setMenuOpen(false);
	};

	const handleConfirmDelete = () => {
		dispatch(deleteActivity(activity._id));
		
		// Show success snackbar
		const successSnackbar: SnackbarItem = {
			id: '',
			type: 'success',
			title: 'Activity Deleted',
			message: `"${activity.title}" has been removed from your itinerary`,
			icon: '🗑️',
			timeout: 4
		};
		dispatch(registerSnackbarItems([successSnackbar]));
		
		setShowDeleteConfirm(false);
	};

	const handleCancelDelete = () => {
		setShowDeleteConfirm(false);
	};

	const getActivityIcon = (type: string) => {
		switch (type) {
			case ActivityType.accommodation:
				return <BedIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
			case ActivityType.food:
				return <UtensilsIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
			case ActivityType.attraction:
				return <LandmarkIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
			case ActivityType.shopping:
				return <ShoppingBagIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
			case ActivityType.transportation:
				return <CarIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
			case ActivityType.excursion:
				return <MapIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
			default:
				return <LandmarkIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
		}
	};

	return (
		<div className={`group bg-white rounded-xl border transition-all duration-200 ${
			showDeleteConfirm 
				? 'border-red-300 bg-red-50' 
				: 'border-gray-200 hover:border-light-sage hover:shadow-sm'
		}`}>
			<div className="p-3 sm:p-4">
				<div className="flex justify-between items-start">
					<div 
						className="flex items-start space-x-3 sm:space-x-4 flex-1 min-w-0 cursor-pointer"
						onClick={handleEditClick}
					>
						<div className={`p-1.5 sm:p-2 rounded-lg transition-colors duration-200 flex-shrink-0 ${
							showDeleteConfirm 
								? 'bg-red-200' 
								: 'bg-light-sage/60 group-hover:bg-light-sage'
						}`}>
							{getActivityIcon(activity.type)}
						</div>
						<div className="flex-1 min-w-0">
							<h4 className="font-medium text-gray-900 text-sm sm:text-base break-words">{activity.title}</h4>
							<p className="text-xs sm:text-sm text-gray-500 mt-0.5 flex items-center">
                                 <ClockIcon size={10} className="sm:w-3 sm:h-3 mr-1 flex-shrink-0" />
                                <span className="truncate">{`${toAmPm(activity.time)}${activity.endTime ? ' - ' + toAmPm(activity.endTime) : ''}`}</span>
                            </p>
							{activity.notes && (
								<p className="text-xs sm:text-sm text-gray-600 mt-2 break-words">{activity.notes}</p>
							)}
						</div>
					</div>

					<div className="relative flex-shrink-0 ml-2" ref={menuRef}>
						{showDeleteConfirm ? (
							<div className="flex items-center space-x-1">
								<button
									onClick={handleConfirmDelete}
									className="p-1.5 sm:p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
									title="Confirm delete"
								>
									<TrashIcon size={14} className="sm:w-4 sm:h-4" />
								</button>
								<button
									onClick={handleCancelDelete}
									className="p-1.5 sm:p-2 bg-gray-300 text-gray-600 rounded-full hover:bg-gray-400 transition-colors"
									title="Cancel delete"
								>
									<XIcon size={14} className="sm:w-4 sm:h-4" />
								</button>
							</div>
						) : (
							<>
								<button 
									onClick={(e) => {
										e.stopPropagation();
										setMenuOpen((o) => !o);
									}} 
									className="p-1 sm:p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
								>
									<MoreVerticalIcon size={14} className="sm:w-4 sm:h-4" />
								</button>
								{menuOpen && (
									<div className="absolute right-0 mt-2 w-28 sm:w-32 bg-white border border-gray-200 rounded-md shadow-lg z-10">
										<button
											onClick={(e) => {
												e.stopPropagation();
												handleEditClick();
											}}
											className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
										>
											<EditIcon size={14} className="mr-2" />
											Edit
										</button>
										<button
											onClick={(e) => {
												e.stopPropagation();
												handleDeleteClick();
											}}
											className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
										>
											<TrashIcon size={14} className="mr-2" />
											Delete
										</button>
									</div>
								)}
							</>
						)}
					</div>
				</div>
			</div>
		</div>
	);
};
