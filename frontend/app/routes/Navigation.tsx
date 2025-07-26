import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { store } from "~/store/store";
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import {useAppDispatch, useAppSelector} from '~/store/hooks';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { Menu, MenuItem } from "@mui/material";
import type { UserProfile } from "~/types/userTypes";
import { Provider, useDispatch } from "react-redux";
import { fetchUserProfile, logout } from "~/store/slices/userSlice";
import socketManager from "~/lib/socket";
import type { Optional } from "~/utils/types";

export default function Navigation() {
	const location = useLocation();
	const userProfile = useAppSelector(selectUserProfile);
	const dispatch = useAppDispatch();

	const handleTripsClick = () => {
		dispatch(fetchUserProfile());
	};

	return (
		<body className="relative flex-column h-screen">
			<header className="z-50 bg-white sticky top-0 w-full control-shadow px-4 shrink-0">
				<nav>
					<div className="flex justify-between items-center px-4">
						<div className="">
							<NavLink to={'/trips'} onClick={handleTripsClick}>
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
								<NavLink
									to={`${route}`}
									key={name}
									className={`${location.pathname === route ? 'text-gray-800 font-semibold' : 'text-gray-500 font-medium'} text-lg hover:text-gray-800 ease-in-out duration-300`}
									onClick={name === 'Trips' ? handleTripsClick : undefined}
								>
									<button className="">
										<span>{name}</span>
									</button>
								</NavLink>
							))}
						</div>
						{userProfile && <AccountButton userProfile={userProfile} />}
					</div>
				</nav>
			</header>
			<main className={`relative flex-column flex-1 ${location.pathname.includes('/dashboard') ? 'overflow-y-hidden' : 'overflow-y-auto'}`}>
				<Outlet />
			</main>
		</body>
	);
}

interface AccountButtonProps {
	userProfile: UserProfile;
}

function AccountButton({ userProfile }: AccountButtonProps) {
	const navigate = useNavigate();
	const [anchorEl, setAnchorEl] = useState<Optional<HTMLElement>>(null);
	const open = Boolean(anchorEl);
	const dispatch = useAppDispatch();

	const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
		setAnchorEl(event.currentTarget);
	}

	const handleClose = () => {
		setAnchorEl(null);
	}

	const handleLogout = async () => {
		try {
			// Only attempt socket disconnect if connected
			if (socketManager.connected) {
				await new Promise<void>((resolve) => {
					socketManager.disconnect(() => resolve());
				});
			}

			await dispatch(logout()).unwrap();
			handleClose();
			navigate('/login');
		} catch (error) {
			console.error('Logout failed:', error);
			// Handle error appropriately
		}
	};


	return (
		<>
			<div
				className="flex-row-center gap-2 text-right text-gray-600 cursor-pointer"
				onClick={handleClick}
			>
				<div className="flex-column -space-y-0.5">
					<p className="font-medium text-[1rem]">{userProfile.firstName} {userProfile.lastName}</p>
					<p className="text-[0.75rem]">{userProfile.username}</p>
				</div>
				<div className="flex text-[45px]">
					<AccountCircleIcon fontSize="inherit" />
				</div>
			</div>
			<Menu
				anchorEl={anchorEl}
				open={open}
				onClose={handleClose}
				anchorOrigin={{
					vertical: 'bottom',
					horizontal: 'right',
				}}
				transformOrigin={{
					vertical: 'top',
					horizontal: 'right',
				}}
			>
				<MenuItem onClick={handleLogout}>Logout</MenuItem>
			</Menu>
		</>)
}
