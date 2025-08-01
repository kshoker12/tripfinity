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
  PlusIcon,
} from 'lucide-react'
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectDays } from '~/store/selectors/itinerariesSelectors';
import { formatDate, isToday, sortTime, toAmPm } from '~/utils/helpers';
import { ActivityType } from '~/types/itinerariesTypes';

const getActivityIcon = (type: string) => {
    switch (type) {
        case ActivityType.accommodation:
            return <BedIcon size={10} className="text-sage" />;
        case ActivityType.food:
            return <UtensilsIcon size={10} className="text-sage" />;
        case ActivityType.attraction:
            return <LandmarkIcon size={10} className="text-sage" />;
        case ActivityType.shopping:
            return <ShoppingBagIcon size={10} className="text-sage" />;
        case ActivityType.transportation:
            return <CarIcon size={10} className="text-sage" />;
        case ActivityType.excursion:
            return <MapIcon size={10} className="text-sage" />;
        default:
            return <LandmarkIcon size={10} className="text-sage" />;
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
        <div className="flex flex-col h-full bg-white overflow-hidden relative cursor-pointer transition-all duration-200 w-full">
            {/* Header */}
            <div className="bg-gradient-to-r from-sage to-emerald-700 text-white p-1.5 sm:p-2">
                <div className="flex items-center gap-1 mb-0.5 sm:mb-1">
                    <CalendarIcon size={12} className="sm:w-2.5 sm:h-2.5 text-white/90" />
                    <h3 className="text-[8px] sm:text-[10px] font-bold">
                        {formatDate(new Date(day.date + 'T00:00:00'))}
                    </h3>
                </div>
                <p className="text-white/80 text-[6px] sm:text-[8px] font-medium">
                    {day.activities.length} {day.activities.length === 1 ? 'Activity' : 'Activities'}
                </p>
            </div>

            {/* Activities List */}
            <div className="flex-1 overflow-y-auto hide-scrollbar p-1.5 sm:p-2">
                {day.activities.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <div className="w-5 h-5 sm:w-6 sm:h-6 bg-gray-100 rounded-full flex items-center justify-center mb-1">
                            <PlusIcon size={10} className="sm:w-3 sm:h-3 text-gray-400" />
                        </div>
                        <h3 className="text-[10px] sm:text-xs font-semibold text-gray-700 mb-0.5 sm:mb-1">No activities planned</h3>
                        <p className="text-gray-500 text-[8px] sm:text-[10px] mb-1.5 sm:mb-2 max-w-xs">
                            This day is free! Add some activities to make the most of your trip.
                        </p>
                        <div className="flex items-center gap-0.5 sm:gap-1 text-sage text-[8px] sm:text-[10px] font-medium">
                            <PlusIcon size={8} className="sm:w-2 sm:h-2" />
                            <span>Click to add activities</span>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-1">
                        <div className="flex items-center justify-between mb-1">
                            <h4 className="text-[10px] sm:text-xs font-semibold text-gray-900">
                                Today's Activities
                            </h4>
                            <div className="w-2 h-0.5 sm:w-3 sm:h-0.5 bg-gradient-to-r from-sage to-emerald-500 rounded-full"></div>
                        </div>
                        <div className="space-y-1">
                            {[...day.activities].sort((a,b)=>sortTime(a.time, b.time)).map((activity) => (
                                <div
                                    key={activity._id}
                                    className="group bg-white rounded-md border border-gray-100 hover:border-sage/30 hover:shadow-sm transition-all duration-200"
                                >
                                    <div className="p-1 sm:p-1.5">
                                        <div className="flex items-start gap-1 sm:gap-1.5">
                                            <div className="p-1 sm:p-1.5 rounded-md bg-sage/10 group-hover:bg-sage/20 transition-colors duration-200 flex-shrink-0">
                                                {getActivityIcon(activity.type)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-semibold text-gray-900 text-[10px] sm:text-xs mb-0.5 break-words">
                                                    {activity.title}
                                                </h4>
                                                <div className="flex items-center gap-0.5 sm:gap-1 text-[8px] sm:text-[10px] text-gray-500">
                                                    <ClockIcon size={8} className="sm:w-2 sm:h-2 text-gray-400" />
                                                    <span className="font-medium">
                                                        {`${toAmPm(activity.time)}${activity.endTime ? ' - ' + toAmPm(activity.endTime) : ''}`}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

