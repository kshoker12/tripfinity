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
  PlusIcon,
} from 'lucide-react'
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectCurrentDay, selectDays } from '~/store/selectors/itinerariesSelectors';
import { formatDate, isToday, sortTime, toAmPm } from '~/utils/helpers';

const getActivityIcon = (type: string) => {
    switch (type) {
        case 'accommodation':
            return <BedIcon size={16} className="text-sage" />;
        case 'food':
            return <UtensilsIcon size={16} className="text-sage" />;
        case 'attraction':
            return <LandmarkIcon size={16} className="text-sage" />;
        case 'shopping':
            return <ShoppingBagIcon size={16} className="text-sage" />;
        case 'transportation':
            return <CarIcon size={16} className="text-sage" />;
        case 'excursion':
            return <MapIcon size={16} className="text-sage" />;
        default:
            return <LandmarkIcon size={16} className="text-sage" />;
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
        <div className="flex flex-col h-full bg-white overflow-hidden relative cursor-pointer transition-all duration-200 w-full">
            {/* Header */}
            <div className="bg-gradient-to-r from-sage to-emerald-600 text-white p-2 sm:p-3">
                <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1">
                    <CalendarIcon size={14} className="sm:w-4 sm:h-4 text-white/90" />
                    <h3 className="text-sm sm:text-base font-bold">
                        {formatDate(new Date(day.date + 'T00:00:00'))}
                    </h3>
                </div>
                <p className="text-white/80 text-xs sm:text-sm font-medium">
                    {day.activities.length} {day.activities.length === 1 ? 'Activity' : 'Activities'}
                </p>
            </div>

            {/* Activities List */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4">
                {day.activities.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-100 rounded-full flex items-center justify-center mb-2 sm:mb-3">
                            <PlusIcon size={20} className="sm:w-6 sm:h-6 text-gray-400" />
                        </div>
                        <h3 className="text-sm sm:text-base font-semibold text-gray-700 mb-1">No activities planned</h3>
                        <p className="text-gray-500 text-xs sm:text-sm mb-3 sm:mb-4 max-w-xs">
                            This day is free! Add some activities to make the most of your trip.
                        </p>
                        <div className="flex items-center gap-1 sm:gap-2 text-sage text-xs sm:text-sm font-medium">
                            <PlusIcon size={14} className="sm:w-4 sm:h-4" />
                            <span>Click to add activities</span>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-2 sm:space-y-3">
                        <div className="flex items-center justify-between mb-2 sm:mb-3">
                            <h4 className="text-sm sm:text-base font-semibold text-gray-900">
                                Today's Activities
                            </h4>
                            <div className="w-4 h-1 sm:w-6 sm:h-1 bg-gradient-to-r from-sage to-emerald-500 rounded-full"></div>
                        </div>
                        <div className="space-y-2 sm:space-y-3">
                            {[...day.activities].sort((a,b)=>sortTime(a.time, b.time)).map((activity) => (
                                <div
                                    key={activity._id}
                                    className="group bg-white rounded-lg sm:rounded-xl border border-gray-100 hover:border-sage/30 hover:shadow-sm sm:hover:shadow-md transition-all duration-200"
                                >
                                    <div className="p-3 sm:p-4">
                                        <div className="flex items-start gap-3 sm:gap-4">
                                            <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-sage/10 group-hover:bg-sage/20 transition-colors duration-200 flex-shrink-0">
                                                {getActivityIcon(activity.type)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-semibold text-gray-900 text-sm sm:text-base mb-1 break-words">
                                                    {activity.title}
                                                </h4>
                                                <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-gray-500">
                                                    <ClockIcon size={12} className="sm:w-4 sm:h-4 text-gray-400" />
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

