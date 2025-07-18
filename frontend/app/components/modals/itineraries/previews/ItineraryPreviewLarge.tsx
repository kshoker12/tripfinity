import React, { act, useMemo, useState } from 'react'
import {
  LandmarkIcon,
  ClockIcon,
  CalendarIcon,
  EyeIcon,
  MapIcon,
  UtensilsIcon,
  ChevronRightIcon,
  BedIcon,
  ShoppingBagIcon,
  CarIcon,
  ClipboardIcon,
} from 'lucide-react'
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectCurrentDay, selectDays } from '~/store/selectors/itinerariesSelectors';
import { formatDate, isToday, sortTime, toAmPm } from '~/utils/helpers';

const getActivityIcon = (type: string) => {
    const commonClasses = 'text-sage';
    switch (type) {
        case 'accommodation':
            return <BedIcon size={18} className={commonClasses} />;
        case 'food':
            return <UtensilsIcon size={18} className={commonClasses} />;
        case 'attraction':
            return <LandmarkIcon size={18} className={commonClasses} />;
        case 'shopping':
            return <ShoppingBagIcon size={18} className={commonClasses} />;
        case 'transportation':
            return <CarIcon size={18} className={commonClasses} />;
        case 'excursion':
            return <MapIcon size={18} className={commonClasses} />;
        default:
            return <LandmarkIcon size={18} className={commonClasses} />;
    }
};

export const ItineraryPreviewLarge = () => {
    const trip = useAppSelector(selectTrip);
    const days = useAppSelector(selectDays);
    const currentDay = useMemo(() => {
        let currDay = 0;
        days.forEach((day, index) => {
            if (isToday(day.date)) currDay = index;
        });
        return currDay;
    }, [trip, days]);
    const day = useMemo(() => days[currentDay], [days, currentDay]);
    
    return day && (
        <div
            className="flex flex-col h-full bg-white rounded-lg overflow-hidden relative cursor-pointer transition-all duration-200 w-full"  
        >
            {/* Header */}
            <div className="bg-white border-b border-gray-100 p-4">
                <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-medium text-gray-900">
                        {formatDate(new Date(day.date + 'T00:00:00'))}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1 flex items-center">
                    <CalendarIcon size={14} className="mr-1" />
                    {day.activities.length} activities
                    </p>
                </div>
                </div>
            </div>
            {/* Activities List */}
            <div className="flex-1 overflow-y-auto hide-scrollbar p-2 space-y-3">
                {day.activities.length === 0 ? (
                    <div className="flex-column items-center justify-center h-full text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                        <ClipboardIcon size={48} strokeWidth={1} className="text-gray-300" />
                        <p className="mt-4 text-center text-gray-600 font-medium">No activities planned for this day</p>
                    </div>
                ) : [...day.activities].sort((a,b)=>sortTime(a.time, b.time)).map((activity) => (
                    <div
                        key={activity._id}
                        className="flex items-start p-3 bg-white rounded-lg border border-gray-200 transition-all duration-200"
                    >
                        <div className="p-2 bg-green-50 rounded-lg mr-3">
                            {getActivityIcon(activity.type)}
                        </div>
                        <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{activity.title}</h4>
                            <p className="text-sm text-gray-500 mt-0.5 flex items-center">
                                 <ClockIcon size={12} className="mr-1" />
                                {`${toAmPm(activity.time)}${activity.endTime ? ' - ' + toAmPm(activity.endTime) : ''}`}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

