import React, {  useMemo } from 'react'
import {
  LandmarkIcon,
  ClockIcon,
  CalendarIcon,
  MapIcon,
  UtensilsIcon,
  BedIcon,
  ShoppingBagIcon,
  CarIcon,
  ClipboardIcon,
} from 'lucide-react'
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectDays } from '~/store/selectors/itinerariesSelectors';
import { formatDate, isToday, sortTime, toAmPm } from '~/utils/helpers';
import { ActivityType } from '~/types/itinerariesTypes';

const getActivityIcon = (type: string) => {
    const commonClasses = 'text-sage';
    switch (type) {
        case ActivityType.accommodation:
            return <BedIcon size={10} className="sm:w-[14px] sm:h-[14px] text-sage" />;
        case ActivityType.food:
            return <UtensilsIcon size={10} className="sm:w-[14px] sm:h-[14px] text-sage" />;
        case ActivityType.attraction:
            return <LandmarkIcon size={10} className="sm:w-[14px] sm:h-[14px] text-sage" />;
        case ActivityType.shopping:
            return <ShoppingBagIcon size={10} className="sm:w-[14px] sm:h-[14px] text-sage" />;
        case ActivityType.transportation:
            return <CarIcon size={10} className="sm:w-[14px] sm:h-[14px] text-sage" />;
        case ActivityType.excursion:
            return <MapIcon size={10} className="sm:w-[14px] sm:h-[14px] text-sage" />;
        default:
            return <LandmarkIcon size={10} className="sm:w-[14px] sm:h-[14px] text-sage" />;
    }
};

export const ItineraryPreviewSmall = () => {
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
            <div className="bg-white border-b border-gray-100 p-1">
                <div className="flex justify-between items-center">
                    <div className=''>
                        <h3 className="text-[10px] sm:text-sm font-medium text-gray-900 break-words">
                            {formatDate(new Date(day.date + 'T00:00:00'))}
                        </h3>
                        <p className="text-[8px] sm:text-xs text-gray-500 mt-0.5 flex items-center">
                            <CalendarIcon size={10} className="sm:w-[14px] sm:h-[14px] mr-1" />
                            {day.activities.length} activities
                        </p>
                    </div>
                </div>
            </div>
            {/* Activities List */}
            <div className="flex-1 overflow-y-auto hide-scrollbar p-1 space-y-1">
                {day.activities.length === 0 ? (
                    <div className="flex-column items-center justify-center h-full text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 p-2">
                        <ClipboardIcon size={20} className="sm:w-8 sm:h-8 text-gray-300" strokeWidth={1} />
                        <p className="mt-1 sm:mt-2 text-center text-gray-600 font-medium text-[10px] sm:text-xs">No activities planned for this day</p>
                    </div>
                ) : [...day.activities].sort((a,b)=>sortTime(a.time, b.time)).map((activity) => (
                    <div
                        key={activity._id}
                        className="flex items-start p-1 bg-white rounded-lg border border-gray-200 transition-all duration-200"
                    >
                        <div className="p-0.5 sm:p-1 bg-green-50 rounded-lg mr-1 sm:mr-1 flex-shrink-0">
                            {getActivityIcon(activity.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-gray-900 text-[10px] sm:text-xs break-words">{activity.title}</h4>
                            <p className="text-[8px] sm:text-[9px] text-gray-500 mt-0.5 flex items-start">
                                 <ClockIcon size={8} className="sm:w-3 sm:h-3 mr-1 flex-shrink-0" />
                                <span className="truncate">{`${toAmPm(activity.time)}${activity.endTime ? ' - ' + toAmPm(activity.endTime) : ''}`}</span>
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

