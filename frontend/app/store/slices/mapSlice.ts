import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { SidePanelMode } from '~/components/modals/map/SidePanel';
import socketManager from '~/lib/socket';
import { type MapPlace, type MapRoute, type MapState } from '~/types/mapTypes';
import type { Optional } from '~/utils/types';
import type { AppDispatch, RootState } from '../store';
import { registerSnackbarItems } from './snackbarSlice';

// Initial State
const initialState: MapState = {
	routes: [],
	savedPlaces: [],
	routeTags: [],
	sidePanelMode: SidePanelMode.Overview,
	selectedRoute: null,
	selectedPlace: null,
	error: null,
};

export const fetchRoutes = createAsyncThunk<MapRoute[]>('map/fetchRoutes', async () => {
	// TODO: validate incoming route objects
	return await socketManager.emitWithCallback<MapRoute[]>('map:getRoutes', 15);
});

export const fetchSavedPlaces = createAsyncThunk<MapPlace[]>('map/fetchSavedPlaces', async () => {
	// TODO: validate incoming place objects
	return await socketManager.emitWithCallback<MapPlace[]>('map:getSavedPlaces', 15);
});

export const savePlace = createAsyncThunk<void, MapPlace, { dispatch: AppDispatch }>(
	'map/savePlace',
	async (place, { dispatch }) => {
		socketManager
			.emitWithCallback('map:savePlace', 20, place)
			.then(() => {
				dispatch(registerSnackbarItems([{
					id: '',
					title: "Place Saved",
					message: "Successfully saved the place!",
					type: 'success',
				}]));
			})
			.catch((error) => {
				// TODO: proper error handling
				dispatch(registerSnackbarItems([{
					id: '',
					title: "Error - Place Not Saved",
					message: "Unable to save the place, please try again later!",
					type: 'error',
				}]));
			});
	}
);

export const unsavePlace = createAsyncThunk<void, MapPlace, { dispatch: AppDispatch }>(
	'map/unsavePlace',
	async (place, { dispatch }) => {
		socketManager
			.emitWithCallback('map:unsavePlace', 20, place)
			.then(() => {
				dispatch(registerSnackbarItems([{
					id: '',
					title: "Place Unsaved",
					message: "Successfully unsaved the place!",
					type: 'success',
				}]));
			})
			.catch((error) => {
				// TODO: proper error handling
				dispatch(registerSnackbarItems([{
					id: '',
					title: "Error - Place Not Unsaved",
					message: "Unable to unsaved the place, please try again later!",
					type: 'error',
				}]));
			});
	}
);

export const saveSelectedRoute = createAsyncThunk.withTypes<{
	state: RootState;
	dispatch: AppDispatch;
}>()('map/saveRoute', async (_, thunkApi) => {
	const selectedRoute = thunkApi.getState().map.selectedRoute;
	if (!selectedRoute) {
		throw new Error('No selected route.');
	}
	await socketManager.emitWithCallback<void>('map:saveRoute', 10, {
		...selectedRoute,
		tags: selectedRoute.tags.map((tag) => tag._id),
	});
});

export const deleteRoutes = createAsyncThunk<void, string[], { dispatch: AppDispatch }>(
	'map/deleteRoutes',
	(routeIds, { dispatch }) => {
		socketManager
			.emitWithCallback<void>('map:deleteRoutes', 30, routeIds)
			.then(() => {
				dispatch(
					registerSnackbarItems([
						{
							id: '',
							type: 'success',
							title: 'Delete Route',
							message: 'Successfully deleted a route!',
							closeReason: 'timeout',
							timeout: 3,
						},
					])
				);
			})
			.catch(() => {
				dispatch(
					registerSnackbarItems([
						{
							id: '',
							type: 'error',
							title: 'Delete Route',
							message: 'Unable to delete the route, please try again later.',
							closeReason: 'timeout',
							timeout: 3,
						},
					])
				);
			});
	}
);

// Map slice
const mapSlice = createSlice({
	name: 'Map Reducer',
	initialState,
	reducers: {
		setRoutes(state, { payload }: PayloadAction<MapRoute[]>) {
			state.routes = payload;
		},
		setSavedPlaces(state, { payload }: PayloadAction<MapPlace[]>) {
			state.savedPlaces = payload;
		},
		setSidePanelMode(state, { payload }: PayloadAction<SidePanelMode>) {
			state.sidePanelMode = payload;
		},
		setSelectedRoute(state, { payload }: PayloadAction<Optional<MapRoute>>) {
			state.selectedRoute = payload;
		},
		setSelectedPlace(state, { payload }: PayloadAction<Optional<MapPlace>>) {
			state.selectedPlace = payload;
		},
		syncPlaceDetails(state, { payload: place }: PayloadAction<MapPlace>) {
			socketManager.emit('map:syncPlaceDetails', place);
		},
	},
	extraReducers: (builder) => {
		builder
			.addCase(fetchRoutes.fulfilled, (state, { payload: routes }: PayloadAction<MapRoute[]>) => {
				state.routes = routes;
				state.error = null;
			})
			.addCase(fetchRoutes.rejected, (state, { error }) => {
				const errorMessage = error.message ?? 'Unable to fetch routes due to unknown error.';
				if (typeof state.error === 'string') {
					state.error += '\n' + errorMessage;
				} else {
					state.error = errorMessage;
				}
				console.error(errorMessage);
			})
			.addCase(fetchRoutes.pending, (state) => {
				state.routes = [];
			})
			.addCase(fetchSavedPlaces.fulfilled, (state, { payload: places }: PayloadAction<MapPlace[]>) => {
				state.savedPlaces = places;
				state.error = null;
			})
			.addCase(fetchSavedPlaces.rejected, (state, { error }) => {
				const errorMessage = error.message ?? 'Unable to fetch saved places due to unknown error.';
				if (typeof state.error === 'string') {
					state.error += '\n' + errorMessage;
				} else {
					state.error = errorMessage;
				}
				console.error(errorMessage);
			})
			.addCase(fetchSavedPlaces.pending, (state) => {
				state.savedPlaces = [];
			});

		builder
			.addCase(saveSelectedRoute.fulfilled, (state, action) => {
				state.sidePanelMode = SidePanelMode.Overview;
			})
			.addCase(saveSelectedRoute.rejected, (state, { error }) => {
				state.error = error.message ?? 'Unable to save selected route due to unknown error.';
				console.error(state.error);
			});
	},
});

// 4) Export actions and reducer
export const {
	setRoutes,
	setSavedPlaces,
	setSidePanelMode,
	setSelectedRoute,
	setSelectedPlace,
	syncPlaceDetails,
} = mapSlice.actions;

export default mapSlice.reducer;
