import { type RouteConfig, index, layout, route } from '@react-router/dev/routes';

export default [
    layout('routes/Navigation.tsx', [
        index('routes/Landing.tsx'),
        // route('explore', 'routes/Explore.tsx'),
        // route('dashboard', 'routes/Dashboard.tsx'),
        route('dashboard/:tripId', 'routes/Dashboard.tsx'),
        // route('login', 'routes/Authentication.tsx')
    ])
] satisfies RouteConfig;

// export default [layout('routes/Navigation.tsx', [index('routes/Dashboard.tsx')])] satisfies RouteConfig;
