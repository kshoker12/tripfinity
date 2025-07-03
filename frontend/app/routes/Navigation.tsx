import { Icon } from '@mui/material';
import React, { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { socketManager } from '~/lib/socket';

export default function Navigation() {
	const location = useLocation();

	return (
		<div className="relative flex-column h-screen">
			<header className="z-50 bg-white sticky top-0 left-0 right-0 control-shadow px-4">
				<nav>
					<div className="flex justify-between items-center px-4">
						<div className="">
							<NavLink to={'/trips'}>
								<div className="flex items-start justify-center">
									<button className="h-16 w-16 ">
										{/* <span className="text-[28px] font-bold text-gray-800">TripFinity</span> */}
										<img src={'/logo2.png'} alt="" className="size-full object-contain" />
									</button>
									<button className="h-20 w-20">
										{/* <span className="text-[28px] font-bold text-gray-800">TripFinity</span> */}
										<img src={'/logo.png'} alt="" className="size-full object-contain" />
									</button>
								</div>
							</NavLink>
						</div>
						<div className="flex justify-center items-center space-x-10">
							{[
								{ name: 'Trips', route: '/trips' },
								// { name: 'Explore', route: '/explore' },
								// { name: 'Dashboard', route: '/dashboard' },
							].map(({ name, route }) => (
								<NavLink to={`${route}`} key={name} className={`${location.pathname === route ? 'text-gray-800 font-semibold' : 'text-gray-500 font-medium'} text-lg hover:text-gray-800 ease-in-out duration-300`}>
									<button className="">
										<span>{name}</span>
									</button>
								</NavLink>
							))}
						</div>
						<NavLink to={'login'}>
							<div className="flex-row-center space-x-2 text-[40px] text-gray-600">
								{/* <button className='text-lg text-gray-600 hover:opacity-black ease-in-out duration-200' >
									<span>Login/Signup</span>
								</button>	 */}
								{/* <AccountCircleIcon fontSize="inherit" /> */}
							</div>
						</NavLink>
					</div>
				</nav>
			</header>
			<main className="relative flex-1">
				<Outlet />
			</main>
		</div>
	);
}
