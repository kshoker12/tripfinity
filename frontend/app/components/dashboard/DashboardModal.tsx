import CloseIcon from '@mui/icons-material/Close';
import { AnimatePresence, motion } from 'motion/react';
import { type ReactNode } from 'react';

type DashboardModalProps = {
	close: () => void;
	layoutId?: string;
	transition?: boolean;
	children: ReactNode;
};

export default function DashboardModal({ close, layoutId, transition = false, children }: DashboardModalProps) {
	return (
		<motion.div className="absolute inset-10 z-[100]
			bg-white rounded-3xl panel-shadow backdrop-blur-2xl"
			initial={transition ? { opacity: 0, y: 30 } : undefined}
			animate={transition ? { opacity: 1, y: 0 } : undefined}
			exit={transition ? { opacity: 0, y: 30 } : undefined}
			transition={{ type: 'spring', duration: 0.7 }}
			layoutId={layoutId}
		>
			<motion.button
				className="absolute top-5 right-5 z-[500] flex text-4xl text-gray-700"
				onClick={close}
				whileHover={{ rotate: 180 }}
				transition={{ type: 'spring', duration: 1.2 }}
			>
				<CloseIcon fontSize="inherit" />
			</motion.button>
			<div className="absolute inset-5">{children}</div>
		</motion.div>
	);
}
