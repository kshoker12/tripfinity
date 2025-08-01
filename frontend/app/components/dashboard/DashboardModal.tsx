import CloseIcon from '@mui/icons-material/Close';
import { animate, AnimatePresence, motion, useMotionValue, type Transition } from 'motion/react';
import { useCallback, useRef, type ReactNode } from 'react';
import {useAppSelector} from "~/store/hooks";
import {getModalUICloseButtonVisible} from "~/store/selectors/ModalUISelectors";
import { useOutsideClick } from '~/utils/hooks';

type DashboardModalProps = {
	close: () => void;
	layoutId?: string;
	transition?: boolean;
	containerStyles?: string;
	contentStyles?: string;
	buttonStyles?: string;
	children: ReactNode;
};

export default function DashboardModal(props: DashboardModalProps) {
	const {
		close, layoutId, transition,
		containerStyles, contentStyles, buttonStyles,
		children
	} = props;

	// modal content transition configs
	const modalRef = useRef<HTMLDivElement>(null);
	const contentInitial = transition && { opacity: 0, y: 30 };
	const contentAnimate = transition && { opacity: 1, y: 0 };
	const contentExit = transition ? { opacity: 0, y: 30 } : undefined;

	useOutsideClick(() => close(), [modalRef]);

	return (
		<motion.div  className={`absolute size-full p-10 z-[400]
			backdrop-blur-xl ${containerStyles ?? ''}`}
			exit={{ opacity: 0 }}
		>
			<motion.div ref={modalRef} className={`relative size-full z-[400]
				overflow-hidden
				bg-white rounded-3xl panel-shadow ${contentStyles ?? ''}`}
				layoutId={layoutId}
				initial={contentInitial}
				animate={contentAnimate}
				exit={contentExit}
			>
				<CloseButton close={close} styles={buttonStyles} />
				{children}
			</motion.div>
		</motion.div>
	);
}

type MemoDashboardModalProps = {
	isOpen: boolean;
	close: () => void;
	layoutId?: string;
	extraStyles?: string;
	children?: ReactNode;
};

export function MemoDashboardModal(props: MemoDashboardModalProps) {
	const { isOpen, close, layoutId, extraStyles, children } = props;``

	const contentOpacity = useMotionValue(0);
	const contentVisibility = useMotionValue('hidden');

	const showModal = useCallback(() => {
		const transition: Transition = { delay: 0.4, duration: 0.3 };
		animate(contentOpacity, 1, transition);
		animate(contentVisibility, 'visible', transition);
	}, []);

	const closeModal = useCallback(() => {
		animate(contentOpacity, 0);
		animate(contentVisibility, 'hidden');
		close();
	}, [close]);

	return (
		<>
			<AnimatePresence>
				{isOpen && (
					<motion.div className={`absolute size-full p-10 z-[400]
						backdrop-blur-xl ${extraStyles ?? ''}`}
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
					>
						<motion.div className="relative size-full
							bg-white rounded-3xl panel-shadow"
							layoutId={layoutId}
							onLayoutAnimationStart={showModal}
						/>
					</motion.div>
				)}
			</AnimatePresence>
			<motion.div className={`absolute size-full p-10 z-[401]
				backdrop-blur-xl ${extraStyles ?? ''}`}
				style={{ opacity: contentOpacity, visibility: contentVisibility }}
			>
				<motion.div className="relative size-full
					overflow-x-hidden overflow-y-auto
					bg-white rounded-3xl panel-shadow"
				>
					<CloseButton close={closeModal} />
					{children}
				</motion.div>
			</motion.div>
		</>
	);
}

type CloseButtonProps = {
	close: DashboardModalProps['close'];
	styles?: string;
}

function CloseButton({ close, styles }: CloseButtonProps) {
	const visible: boolean = useAppSelector(getModalUICloseButtonVisible);
	if (!visible) return null;

	return (
		<motion.button
			className={`absolute top-5 right-5 z-[700] flex text-4xl text-white ${styles ?? ''}`}
			onClick={close}
			whileHover={{ rotate: 90 }}
			transition={{ type: 'spring', damping: 8, duration: 1 }}
		>
			<CloseIcon fontSize="inherit" />
		</motion.button>
	);
}
