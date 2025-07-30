import { ActivityItem } from './ActivityItem';
import { ClipboardIcon } from 'lucide-react';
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
				<div className="flex-column items-center justify-center h-48 sm:h-64 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 p-4">
					<ClipboardIcon size={40} className="sm:w-12 sm:h-12 text-gray-300" strokeWidth={1} />
					<p className="mt-3 sm:mt-4 text-center text-gray-600 font-medium text-sm sm:text-base">No activities planned for this day</p>
					<p className="text-xs sm:text-sm text-gray-500 mt-1 text-center">Click "Add Activity" to start planning</p>
				</div>
			) : (
				<div className="space-y-3 sm:space-y-4">
					{[...day.activities].sort((a,b) => sortTime(a.time, b.time)).map((activity) => (
						<ActivityItem 
							key={activity._id} 
							activity={activity} 
							onEditActivity={onEditActivity}
						/>
					))}
				</div>
			)}
		</>
	);
};
