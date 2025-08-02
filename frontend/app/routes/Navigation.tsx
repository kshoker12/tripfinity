import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { Menu, MenuItem } from "@mui/material";
import { AnimatePresence, motion } from 'motion/react';
import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import MaterialIcon from '~/components/shared/MaterialIcon';
import socketManager from "~/lib/socket";
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectSnackbarItems, selectSnackbarItemStack } from '~/store/selectors/snackbarSelectors';
import { selectUserProfile, selectAuthStatus } from '~/store/selectors/userSelector';
import { fetchUserProfile, logout } from "~/store/slices/userSlice";
import { defaultSnackbarBackgroundColors, defaultSnackbarIcons, defaultSnackbarMessages, defaultSnackbarTitles } from '~/types/snackbarTypes';
import type { UserProfile } from "~/types/userTypes";
import type { Optional } from "~/utils/types";
import CloseIcon from '@mui/icons-material/Close';
import { popMessages } from '~/store/slices/snackbarSlice';

export default function Navigation() {
	const dispatch = useAppDispatch();
	const location = useLocation();
	const userProfile = useAppSelector(selectUserProfile);
	const authStatus = useAppSelector(selectAuthStatus);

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
						{/* Only show navigation tabs when user is authenticated */}
						{authStatus.name === 'Authenticated' && (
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
						)}
						{userProfile && <AccountButton userProfile={userProfile} />}
					</div>
				</nav>
			</header>
			<main className={`relative flex-column flex-1 ${location.pathname.includes('/dashboard') ? 'overflow-y-hidden' : 'overflow-y-auto'}`}>
				<MessageStackSnackbar />
				<Outlet />
			</main>
		</body>
	);
}

function MessageStackSnackbar() {
	const dispatch = useAppDispatch();

	const messageStack = useAppSelector(selectSnackbarItemStack);
	const messages = useAppSelector(selectSnackbarItems);

	return (
		<motion.div className="fixed left-7 bottom-7 size-fit max-w-1/2
			flex-column gap-3 justify-end bg-transparent z-[1000]"
		>
			<AnimatePresence>
				{messageStack.flatMap((messageId) => {
					const message = messages[messageId];
					if (!message) return [];
					return (
						<motion.div key={messageId}
							className="flex gap-4 pl-5 pr-6 pt-2 pb-3 bg-white rounded-2xl panel-shadow"
							style={{ backgroundColor: defaultSnackbarBackgroundColors[message.type] }}
							initial={{ opacity: 0, scale: 0.9 }}
							animate={{ opacity: 1, scale: 1 }}
							exit={{ opacity: 0, scale: 0.9 }}
							layout
						>
							<div className="flex-row-center">
								<MaterialIcon id={message.icon ?? defaultSnackbarIcons[message.type]}
									extraStyles="text-3xl"
								/>
							</div>
							<div className="flex-column">
								<p className="font-medium text-[1rem]">
									{message.title ?? defaultSnackbarTitles[message.type]}
								</p>
								<p className="text-[0.8rem]">
									{message.message ?? defaultSnackbarMessages[message.type]}
								</p>
							</div>
							{message.closeReason === 'manual' && (
								<motion.button className="flex-row-center text-2xl"
									onClick={() => dispatch(popMessages([messageId]))}
									whileHover={{ rotate: 90 }}
									whileTap={{ scale: 0.9 }}
								>
									<CloseIcon fontSize='inherit' />
								</motion.button>
							)}
						</motion.div>
					)
				})}
			</AnimatePresence>
		</motion.div>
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
