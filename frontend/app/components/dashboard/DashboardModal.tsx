import { type ReactNode } from 'react';
import CloseIcon from '@mui/icons-material/Close';

type DashboardModalProps = {
	isOpen: boolean;
	close: () => void;
	children: ReactNode;
};

export default function DashboardModal({ isOpen, close, children }: DashboardModalProps) {
	return (
		<div className={`${!isOpen ? 'hidden' : 'fixed'} top-20 inset-x-0 bottom-0 z-[100] bg-white animate-fadeUp`}>
			<button
				className="absolute top-5 right-5 z-[300] text-4xl text-gray-700 flex
                    hover:animate-[rotateModalCloseButton_0.5s_ease-in-out_forwards]"
				onClick={close}
			>
				<CloseIcon fontSize="inherit" />
			</button>
			<div className="absolute inset-0 z-[200]">{children}</div>
		</div>
	);
}
