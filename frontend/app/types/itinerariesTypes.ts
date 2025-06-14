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
	id: string;
	title: string;
	time: string;
	type: ActivityType;
	notes?: string;
}

export interface ItineraryDay {
	date: string;
	activities: Activity[];
}

export enum ItineraryMode {
	IDLE = 'IDLE',
	ADD = 'ADD',
}

export interface ItinerariesState {
	days: ItineraryDay[];
	mode: ItineraryMode;
	currentDay: number;
}
