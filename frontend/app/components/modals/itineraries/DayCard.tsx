import { ActivityItem } from './ActivityItem';
import { CalendarIcon, PlusIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ItineraryDay, Activity } from '~/types/itinerariesTypes';
import { sortTime } from '~/utils/helpers';

interface DayCardProps {
	day: ItineraryDay;
	onEditActivity?: (activity: Activity) => void;
}

export const DayCard = ({ day, onEditActivity }: DayCardProps) => {
	return (
		<>
			{day.activities.length === 0 ? (
				<div className="flex flex-col items-center justify-center h-48 sm:h-64 text-center p-4">
					<div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
						<CalendarIcon size={24} className="sm:w-8 sm:h-8 text-gray-400" />
					</div>
					<h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-1 sm:mb-2">No activities planned</h3>
					<p className="text-gray-500 text-xs sm:text-sm mb-4 sm:mb-6 max-w-sm">
						This day is free! Add some activities to make the most of your trip.
					</p>
					<div className="flex items-center gap-1.5 sm:gap-2 text-sage text-xs sm:text-sm font-medium">
						<PlusIcon size={14} className="sm:w-4 sm:h-4" />
						<span>Click "Add Activity" to get started</span>
					</div>
				</div>
			) : (
				<div className="space-y-3 sm:space-y-4">
					<div className="flex items-center justify-between mb-3 sm:mb-4">
						<h3 className="text-base sm:text-lg font-semibold text-gray-900">
							{day.activities.length} {day.activities.length === 1 ? 'Activity' : 'Activities'}
						</h3>
						<div className="w-6 h-1 sm:w-8 sm:h-1 bg-gradient-to-r from-sage to-emerald-500 rounded-full"></div>
					</div>
					<div className="flex-column gap-3">
						{[...day.activities].sort((a, b) => sortTime(a.time, b.time)).map((activity) => (
							<ActivityItem
								key={activity._id}
								activity={activity}
								onEditActivity={onEditActivity}
							/>
						))}
					</div>
				</div>
			)}
		</>
	);
};
