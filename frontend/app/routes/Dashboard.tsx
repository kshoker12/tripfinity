import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { useNavigate, useParams } from 'react-router';
import socketManager from '~/lib/socket';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip, selectTripLoadStatus } from '~/store/selectors/appSelectors';
import { joinTripRoom, leaveTripRoom } from '~/store/slices/appSlice';
import { TripLoadStatus } from '~/types/appTypes';
import LoadingAnimation from '~/components/LoadingAnimation';
import { selectAuthStatus, selectUserProfile } from '~/store/selectors/userSelector';
import { AuthStatus } from '~/types/userTypes';
import { makeDefaultDashboardConfig, type DashboardConfig, type DashboardWidgetInfo } from '../components/dashboard/shared';
import { AnimatePresence, motion } from 'motion/react';
import { DashboardConfigContext } from '~/components/dashboard/contexts/DashboardConfigContext';
import DashboardContent from '~/components/dashboard/DashboardContent';
import { APIProvider as GoogleAPIProvider } from "@vis.gl/react-google-maps";

export type DashboardWidgetProps = {
	config: DashboardWidgetInfo;
};

export default function Dashboard() {
	const dispatch = useAppDispatch();
	const navigate = useNavigate();

	const userProfile = useAppSelector(selectUserProfile);
	const trip = useAppSelector(selectTrip);
	const tripLoadStatus = useAppSelector(selectTripLoadStatus);
	const { name: userAuthStatus } = useAppSelector(selectAuthStatus);
	const { tripId } = useParams();

	const [dashboardConfig, setDashboardConfig] = useState(makeDefaultDashboardConfig());

	useEffect(() => {
		initialization: {
			if (userAuthStatus === AuthStatus.unauthenticated) {
				navigate("/login", { replace: true });
				break initialization;
			}

			const configString = localStorage.getItem(`dashboard-${tripId}`);
			if (!configString) break initialization;
			try {
				const config = JSON.parse(configString);
				setDashboardConfig(config);
			} catch (error) {
				console.error("Failed to restore dashboard config:", error);
			}
		}
		return () => {
			dispatch(leaveTripRoom());
		}
	}, [userAuthStatus]);

	useEffect(() => {
		if (socketManager.connected && !trip) {
			dispatch(joinTripRoom({ tripId: tripId! }));
		}
	}, [socketManager.connected]);

	const updateDashboardConfig = useCallback((action: SetStateAction<DashboardConfig>) => {
		setDashboardConfig((oldDashboardConfig) => {
			let newDashboardConfig = action;
			if (typeof action === 'function') {
				newDashboardConfig = action(oldDashboardConfig);
			}
			if (tripId) {
				try {
					const configString = JSON.stringify(newDashboardConfig);
					localStorage.setItem(`dashboard-${tripId}`, configString);
				} catch (error) {
					console.error("Failed to persist dashboard config:", error);
				}
			}
			return newDashboardConfig as DashboardConfig;
		});
	}, []);

	return (
		<>
			{/* TODO: extract body of the following conditionals to separate React components */}
			<AnimatePresence mode='popLayout'>
				{(tripLoadStatus.name === TripLoadStatus.loading || userProfile === null) && (
					<motion.div className="flex justify-center items-center size-full"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
					>
						<LoadingAnimation />
					</motion.div>
				)}
			</AnimatePresence>
			{tripLoadStatus.name === TripLoadStatus.error && (
				<div className="flex flex-col items-center justify-center h-full">
					<span className="text-red-500">
						Error loading dashboard. Please try again later. {tripLoadStatus.errorMessage}
					</span>
				</div>
			)}
			<AnimatePresence mode='popLayout'>
				{(tripLoadStatus.name === TripLoadStatus.initialized) && trip && userProfile && (
					<GoogleAPIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
						<DashboardConfigContext value={{
							dashboardConfig, setDashboardConfig: updateDashboardConfig
						}}>
							<DashboardContent userProfile={userProfile} trip={trip} />
						</DashboardConfigContext>
					</GoogleAPIProvider>
				)}
			</AnimatePresence>
		</>
	);
}
