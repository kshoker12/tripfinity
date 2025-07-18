import { type JSX, useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useAnimate } from 'motion/react';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { cubicBezier, type Transition } from 'motion';

export type ContentCarouselProps = {
	children: JSX.Element[];
	initialIndex?: number;
	autoAdvance?: boolean;
	autoAdvanceInterval?: number;
	pauseOnHover?: boolean;
	onContentClick?: () => void;
};

const navigationButtonStyles = `
flex items-center justify-center size-11 rounded-full
disabled:text-white/60 disabled:bg-transparent disabled:cursor-default hover:bg-white/30 transition-colors
`;

export default function ContentCarousel({ 
	children, 
	initialIndex, 
	autoAdvance = false, 
	autoAdvanceInterval = 4000,
	pauseOnHover = true,
	onContentClick
}: ContentCarouselProps) {
	let initialSelectedIndex = initialIndex ?? 0;
	if (initialSelectedIndex < 0 || initialSelectedIndex >= children.length) {
		initialSelectedIndex = 0;
	}
	const [{ selectedIndex, directionUnit }, setState] = useState({
		selectedIndex: initialSelectedIndex,
		directionUnit: 1 as -1 | 1,
	});
	const [isPaused, setIsPaused] = useState(false);
	const carouselRef = useRef<HTMLDivElement>(null);

	function navigateTo(index: number) {
		if (index === selectedIndex) return;
		setState({
			selectedIndex: index,
			directionUnit: index < selectedIndex ? -1 : 1,
		});
	}

	const transition: Transition = {
		ease: cubicBezier(0.8, 0, 0.2, 1),
		duration: 0.75,
	};
	
	// Auto-advance slides
	useEffect(() => {
		if (!autoAdvance || isPaused || children.length <= 1) return;
		
		const interval = setInterval(() => {
			// Advance to next slide or cycle back to first slide
			const nextIndex = selectedIndex === children.length - 1 ? 0 : selectedIndex + 1;
			navigateTo(nextIndex);
		}, autoAdvanceInterval);
		
		return () => clearInterval(interval); // Cleanup on unmount
	}, [autoAdvance, autoAdvanceInterval, selectedIndex, isPaused, children.length]);
	
	// Handle hover state for pausing
	useEffect(() => {
		if (!autoAdvance || !pauseOnHover || !carouselRef.current) return;
		
		const element = carouselRef.current;
		
		const handleMouseEnter = () => setIsPaused(true);
		const handleMouseLeave = () => setIsPaused(false);
		
		element.addEventListener('mouseenter', handleMouseEnter);
		element.addEventListener('mouseleave', handleMouseLeave);
		
		return () => {
			element.removeEventListener('mouseenter', handleMouseEnter);
			element.removeEventListener('mouseleave', handleMouseLeave);
		};
	}, [autoAdvance, pauseOnHover]);

	const ChevronButtons = () => (
		<div
			className="absolute flex justify-between size-full px-5
                text-4xl text-white pointer-events-none"
		>
			<div className="flex-column justify-center pointer-events-auto">
				<button 
					className={`${navigationButtonStyles}`}
					onClick={(e) => {
						e.stopPropagation(); // Prevent click from opening the modal
						// Loop around to the last image when at the first image
						const prevIndex = selectedIndex === 0 ? children.length - 1 : selectedIndex - 1;
						navigateTo(prevIndex);
					}}
				>
					<ChevronLeftIcon fontSize="inherit" />
				</button>
			</div>
			<div className="flex-column justify-center pointer-events-auto">
				<button 
					className={`${navigationButtonStyles}`}
					onClick={(e) => {
						e.stopPropagation(); // Prevent click from opening the modal
						// Loop around to the first image when at the last image
						const nextIndex = selectedIndex === children.length - 1 ? 0 : selectedIndex + 1;
						navigateTo(nextIndex);
					}}
				>
					<ChevronRightIcon fontSize="inherit" />
				</button>
			</div>
		</div>
	);

	return (
		<div ref={carouselRef} className="relative flex size-full w-full h-full overflow-hidden">
			<AnimatePresence mode="popLayout">
				<motion.div 
					className="size-full w-full h-full cursor-pointer" 
					key={selectedIndex} 
					initial={{ opacity: 0, x: directionUnit * 20 }} 
					animate={{ opacity: 1, x: 0 }} 
					exit={{ opacity: 0 }} 
					transition={transition}
					onClick={onContentClick}
				>
					{children[selectedIndex]}
				</motion.div>
			</AnimatePresence>

			{/* Buttons don't propagate clicks, but image content will */}
			<ChevronButtons />

			<div 
				className="absolute bottom-0 flex justify-center w-full py-3 text-white pointer-events-none"
			>
				<div className="flex gap-2 pointer-events-auto">
					{Array(children.length)
						.fill(0)
						.map((_, index) => (
							<motion.div
								key={`ellipsis-${index}`}
								onClick={(e) => {
									e.stopPropagation(); // Prevent click from opening the modal
									navigateTo(index);
								}}
								className={`${index === selectedIndex ? 'w-6 h-2 bg-white' : 'size-2 bg-white/80'}
                                        cursor-pointer control-shadow transition-colors`}
								style={{ borderRadius: '10px' }}
								layout
								transition={transition}
							/>
						))}
				</div>
			</div>
		</div>
	);
}
