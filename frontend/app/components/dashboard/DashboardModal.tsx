import CloseIcon from '@mui/icons-material/Close';
import { motion } from 'motion/react';
import { type ReactNode } from 'react';

type DashboardModalProps = {
	close: () => void;
	layoutId?: string;
	transition?: boolean;
	extraStyles?: string;
	children: ReactNode;
};

export default function DashboardModal({ close, layoutId, transition, extraStyles, children }: DashboardModalProps) {
	return (
		<motion.div className={`absolute size-full p-10 z-[400]
			backdrop-blur-xl
			${extraStyles ?? ''}`}
			exit={{ opacity: 0 }}
		>
			<motion.div className="relative size-full
				overflow-x-hidden overflow-y-auto
				bg-white rounded-3xl panel-shadow"
				initial={transition ? { opacity: 0, y: 30 } : undefined}
				animate={transition ? { opacity: 1, y: 0 } : undefined}
				exit={transition ? { opacity: 0, y: 30 } : undefined}
				transition={{ type: 'spring', duration: 0.7 }}
				layoutId={layoutId}
			>
				<motion.button
					className="absolute top-5 right-5 z-[700] flex text-4xl text-gray-700"
					onClick={close}
					whileHover={{ rotate: 90 }}
					transition={{ type: 'spring', damping: 8, duration: 1 }}
				>
					<CloseIcon fontSize="inherit" />
				</motion.button>
				{children}
			</motion.div>
		</motion.div>
	);
}
