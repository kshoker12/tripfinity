import { ActivityItem } from './ActivityItem';
import { CalendarIcon, PlusIcon } from 'lucide-react';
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
				<div className="flex flex-col items-center justify-center h-64 text-center">
					<div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
						<CalendarIcon size={32} className="text-gray-400" />
					</div>
					<h3 className="text-lg font-semibold text-gray-700 mb-2">No activities planned</h3>
					<p className="text-gray-500 text-sm mb-6 max-w-sm">
						This day is free! Add some activities to make the most of your trip.
					</p>
					<div className="flex items-center gap-2 text-sage text-sm font-medium">
						<PlusIcon size={16} />
						<span>Click "Add Activity" to get started</span>
					</div>
				</div>
			) : (
				<div className="space-y-4">
					<div className="flex items-center justify-between mb-4">
						<h3 className="text-lg font-semibold text-gray-900">
							{day.activities.length} {day.activities.length === 1 ? 'Activity' : 'Activities'}
						</h3>
						<div className="w-8 h-1 bg-gradient-to-r from-sage to-emerald-500 rounded-full"></div>
					</div>
					<div className="space-y-3">
						{[...day.activities].sort((a,b) => sortTime(a.time, b.time)).map((activity) => (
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
