import { type RouteConfig, index, layout, route } from '@react-router/dev/routes';
import { redirect } from 'react-router';

export default [
	layout('routes/Navigation.tsx', [
		// index('routes/Landing.tsx'),
		// route('explore', 'routes/Explore.tsx'),
		// route('dashboard', 'routes/Dashboard.tsx'),
		index('routes/RedirectPage.tsx'),
		route('dashboard/:tripId', 'routes/dashboard/Dashboard.tsx'),
		route('login', 'routes/Login.tsx'),
		route('signup', 'routes/Signup.tsx'),
		route('trips', 'routes/Landing.tsx')
	]),
] satisfies RouteConfig;

// export default [layout('routes/Navigation.tsx', [index('routes/Dashboard.tsx')])] satisfies RouteConfig;
