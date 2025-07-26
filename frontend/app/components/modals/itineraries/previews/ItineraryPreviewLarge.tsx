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
            <div className="bg-white border-b border-gray-100 p-3 sm:p-4">
                <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-base sm:text-lg font-medium text-gray-900 break-words">
                        {formatDate(new Date(day.date + 'T00:00:00'))}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1 flex items-center">
                    <CalendarIcon size={12} className="sm:w-[14px] sm:h-[14px] mr-1" />
                    {day.activities.length} activities
                    </p>
                </div>
                </div>
            </div>
            {/* Activities List */}
            <div className="flex-1 overflow-y-auto hide-scrollbar p-2 space-y-2 sm:space-y-3">
                {day.activities.length === 0 ? (
                    <div className="flex-column items-center justify-center h-full text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 p-4">
                        <ClipboardIcon size={40} className="sm:w-12 sm:h-12 text-gray-300" strokeWidth={1} />
                        <p className="mt-3 sm:mt-4 text-center text-gray-600 font-medium text-sm sm:text-base">No activities planned for this day</p>
                    </div>
                ) : [...day.activities].sort((a,b)=>sortTime(a.time, b.time)).map((activity) => (
                    <div
                        key={activity._id}
                        className="flex items-start p-2 sm:p-3 bg-white rounded-lg border border-gray-200 transition-all duration-200"
                    >
                        <div className="p-1.5 sm:p-2 bg-green-50 rounded-lg mr-2 sm:mr-3 flex-shrink-0">
                            {getActivityIcon(activity.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-gray-900 text-sm sm:text-base break-words">{activity.title}</h4>
                            <p className="text-xs sm:text-sm text-gray-500 mt-0.5 flex items-center">
                                 <ClockIcon size={10} className="sm:w-3 sm:h-3 mr-1 flex-shrink-0" />
                                <span className="truncate">{`${toAmPm(activity.time)}${activity.endTime ? ' - ' + toAmPm(activity.endTime) : ''}`}</span>
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

