import { BedIcon, UtensilsIcon, LandmarkIcon, ShoppingBagIcon, CarIcon, MapIcon } from 'lucide-react';

export enum ActivityType {
	accommodation = 'Accommodation',
	food = 'Food & Drinks',
	attraction = 'Attraction',
	shopping = 'Shopping',
	transportation = 'Transportation',
	excursion = 'Excursion',
}

export const ActivityIcons = {
	Accommodation: BedIcon,
	'Food & Drinks': UtensilsIcon,
	Attraction: LandmarkIcon,
	Shopping: ShoppingBagIcon,
	Transportation: CarIcon,
	Excursion: MapIcon,
};

export interface Activity {
	_id: string;
	trip_id: string;
	itinerary_id: string;
	title: string;
	time: string;
	endTime?: string;
	type: string;
	notes?: string;
}

export interface ItineraryDay {
	_id: string;
	trip_id: string;
	date: string;
	activities: Activity[];
}

export enum ItineraryMode {
	IDLE = 'IDLE',
	ADD = 'ADD',
	EDIT = 'EDIT',
	RECOMMENDATIONS = 'RECOMMENDATIONS',
}

export interface ItinerariesState {
	days: ItineraryDay[];
	mode: ItineraryMode;
	currentDay: number;
	editingActivity: Activity | null;
}
