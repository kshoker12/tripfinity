import React, { useState, useRef, useEffect } from 'react';
import { BedIcon, UtensilsIcon, LandmarkIcon, ShoppingBagIcon, CarIcon, MapIcon, MoreVerticalIcon, ClockIcon } from 'lucide-react';
import { formatMessageTimestamp, toAmPm } from '~/utils/helpers';
import type { Activity } from '~/types/itinerariesTypes';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { deleteActivity, removeActivity } from '~/store/slices/itinerariesSlice';
import { selectCurrentDay } from '~/store/selectors/itinerariesSelectors';

export interface ActivityItemProps {
	activity: Activity;
}

export const ActivityItem = ({ activity }: ActivityItemProps) => {
	const [menuOpen, setMenuOpen] = useState(false);
	const menuRef = useRef<HTMLDivElement>(null);
	const dispatch = useAppDispatch();
	const currentDay = useAppSelector(selectCurrentDay);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
				setMenuOpen(false);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	const getActivityIcon = (type: string) => {
		const commonClasses = 'text-sage';
		switch (type) {
			case 'accommodation':
				return <BedIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
			case 'food':
				return <UtensilsIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
			case 'attraction':
				return <LandmarkIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
			case 'shopping':
				return <ShoppingBagIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
			case 'transportation':
				return <CarIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
			case 'excursion':
				return <MapIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
			default:
				return <LandmarkIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
		}
	};

	return (
		<div className="group bg-white rounded-xl border border-gray-200 hover:border-light-sage hover:shadow-sm transition-all duration-200">
			<div className="p-3 sm:p-4">
				<div className="flex justify-between items-start">
					<div className="flex items-start space-x-3 sm:space-x-4 flex-1 min-w-0">
						<div className="p-1.5 sm:p-2 bg-light-sage/60 rounded-lg group-hover:bg-light-sage transition-colors duration-200 flex-shrink-0">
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
						<button 
							onClick={() => setMenuOpen((o) => !o)} 
							className="p-1 sm:p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
						>
							<MoreVerticalIcon size={14} className="sm:w-4 sm:h-4" />
						</button>
						{menuOpen && (
							<div className="absolute right-0 mt-2 w-28 sm:w-32 bg-white border border-gray-200 rounded-md shadow-lg z-10">
								{/* <button
									onClick={handleEdit}
									className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
								>
									Edit
								</button> */}
								<button
									onClick={() => {
										dispatch(deleteActivity(activity._id));
										setMenuOpen(false);
									}}
									className="block w-full text-left px-3 sm:px-4 py-2 text-xs sm:text-sm text-gray-700 hover:bg-gray-100"
								>
									Delete
								</button>
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
};
