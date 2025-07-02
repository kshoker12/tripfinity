import React from 'react';
import { ActivityItem } from './ActivityItem';
import { ClipboardIcon } from 'lucide-react';
import type { ItineraryDay } from '~/types/itinerariesTypes';

export const DayCard = ({ day }: { day: ItineraryDay }) => {
	if (day.activities.length === 0) {
		return (
			<div className="flex-column items-center justify-center h-64 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
				<ClipboardIcon size={48} strokeWidth={1} className="text-gray-300" />
				<p className="mt-4 text-center text-gray-600 font-medium">No activities planned for this day</p>
				<p className="text-sm text-gray-500 mt-1">Click "Add Activity" to start planning</p>
			</div>
		);
	} else {
		return <div className="space-y-4">{day && day.activities.map((activity) => <ActivityItem key={activity._id} activity={activity} />)}</div>;
	}
};
