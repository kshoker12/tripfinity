import { createSlice } from '@reduxjs/toolkit';
import { type MapState, TravelMode } from '~/types/mapTypes';

// Initial State
const initialState: MapState = {
	plannedRoutes: [
		{
			id: 'route1',
			name: 'UBC Campus (route name)',
			description:
				'This is some description text added by the user. A route consists of arbitrarily many stops. Users can also customize the icon shown below for the stops. For descriptions longer than three lines, it will be truncated with ellipsis like this.',
			imageUrls: ['https://visit.ubc.ca/wp-content/uploads/2019/07/nitobe_3-1940x1216_2x-1024x642.jpg'],
			from: {
				name: 'Beaty Biodiversity Museum',
				placeId: null,
				locationId: null,
				level: 0,
				iconId: null,
			},
			stops: [
				{
					name: 'Rain or Shine Ice Cream',
					placeId: null,
					locationId: null,
					level: 1,
					iconId: null,
				},
				{
					name: 'Freshslice Pizza',
					placeId: null,
					locationId: null,
					level: 1,
					iconId: null,
				},
			],
			to: {
				name: 'Nitobe Memorial Garden',
				placeId: null,
				locationId: null,
				level: 0,
				iconId: null,
			},
			travelMode: TravelMode.walking,
			tagIds: ['tag1', 'tag2', 'tag3'],
			itineraryItemId: null,
		},
	],
	pinnedLocations: [
		{
			id: 'location1',
			placeId: '',
			label: 'Pacific Museum of Earth',
			address: '6339 Stores Rd, Vancouver, BC  V6T 1Z4',
			latitude: 49.262782620357235,
			longitude: -123.25195940283261,
			imageUrls: ['https://lh3.googleusercontent.com/p/AF1QipOJPUNW2YkOlvVcX4qWdXhGYPvDLG2deQGdQwwz=s1360-w1360-h1020'],
			tagIds: [],
			customInfo: {
				Phone: {
					value: '+1 (604) 822-6992',
					iconId: null,
				},
				Admission: {
					value: '$10.00 (Official)',
					iconId: null,
				},
			},
		},
		{
			id: 'location2',
			placeId: '',
			label: 'UBC Rose Garden',
			address: '6301 Crescent Rd, Vancouver, BC  V6T 1Z2',
			latitude: 49.26950158167144,
			longitude: -123.25647108039287,
			imageUrls: ['https://lh3.googleusercontent.com/gps-cs-s/AC9h4noPeqlZ56lWct8L6EO0Ad-e3x3v9G66fpomGYstNJ0EzM33S4kAn8HBTTi3hGT2a1m6CznqzEJbUpH2EJOSKHBuFEsS7kMq-5q2XRizVqJ2ytgyr-d6XRwgKko0xtaIGYBdfSbT1w=s1360-w1360-h1020'],
			tagIds: ['tag1', 'tag3'],
			customInfo: {
				Phone: {
					value: '+1 (604) 822-6000',
					iconId: null,
				},
				Accessibility: {
					value: 'Dogs Allowed',
					iconId: null,
				},
			},
		},
	],
	routeTags: [
		{
			id: 'tag1',
			name: 'Walk',
			color: '#e9c39e',
			iconId: null,
		},
		{
			id: 'tag2',
			name: 'Foodie',
			color: '#9ec6e9',
			iconId: null,
		},
		{
			id: 'tag3',
			name: 'Sight-seeing',
			color: '#d3d37b',
			iconId: null,
		},
	],
};

// Map slice
const mapSlice = createSlice({
	name: 'Map Reducer',
	initialState,
	reducers: {
        addRoute: (state, action) => {
            state.plannedRoutes.push(action.payload);
        }
    },
});

// 4) Export actions and reducer
export const { addRoute } = mapSlice.actions;

export default mapSlice.reducer;
