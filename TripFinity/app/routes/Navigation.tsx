import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';

export default function Navigation() {
	const location = useLocation();

	return (
		<div className="flex flex-col h-screen relative">
			<header className="z-50 bg-gray-200 sticky top-0 left-0 right-0">
				<nav>
					<div className="flex flex-row justify-between items-center px-4 py-2">
						<div className="">
							<NavLink to={'/'}>
								<button>
									<span>TripFinity</span>
								</button>
							</NavLink>
						</div>
						<div className="flex justify-center items-center space-x-4">
							{[
								{ name: 'Home', route: '/' },
								{ name: 'Explore', route: 'explore' },
								{ name: 'Dashboard', route: 'dashboard' },
							].map(({ name, route }) => (
								<NavLink to={`${route}`} key={name}>
									<button className="">
										<span>{name}</span>
									</button>
								</NavLink>
							))}
							<NavLink to={'login'}>
								<button>
									<span>Login/Signup</span>
								</button>
							</NavLink>
						</div>
					</div>
				</nav>
			</header>
			<main className="flex-1 overflow-y-auto">
				<Outlet />
			</main>
		</div>
	);
}
