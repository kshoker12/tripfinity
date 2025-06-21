import {type JSX, useState} from "react";
import {AnimatePresence, motion, useAnimate} from "motion/react";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import {cubicBezier, type Transition} from "motion";

export type ContentCarouselProps = {
    children: JSX.Element[];
    initialIndex?: number;
};

const navigationButtonStyles = `
flex items-center justify-center size-11 rounded-full
disabled:text-white/60 disabled:bg-transparent disabled:cursor-default hover:bg-white/30 transition-colors
`

export default function ContentCarousel({ children, initialIndex }: ContentCarouselProps) {
    let initialSelectedIndex = initialIndex ?? 0;
    if (initialSelectedIndex < 0 || initialSelectedIndex >= children.length) {
        initialSelectedIndex = 0;
    }
    const [{ selectedIndex, directionUnit }, setState] = useState({
        selectedIndex: initialSelectedIndex,
        directionUnit: 1 as (-1 | 1),
    });

    function navigateTo(index: number) {
        if (index === selectedIndex) return;
        setState({
            selectedIndex: index,
            directionUnit: (index < selectedIndex) ? -1 : 1,
        });
    }

    const transition: Transition = {
        ease: cubicBezier(0.8,0,0.2,1),
        duration: 0.75,
    };

    const ChevronButtons = () => (
        <div className="absolute flex flex-row justify-between size-full px-5
                text-4xl text-white">
            <div className="flex flex-col justify-center">
                <button className={`${navigationButtonStyles}`}
                        disabled={selectedIndex === 0}
                        onClick={() => navigateTo(selectedIndex - 1)}>
                    <ChevronLeftIcon fontSize="inherit" />
                </button>
            </div>
            <div className="flex flex-col justify-center">
                <button className={`${navigationButtonStyles}`}
                        disabled={selectedIndex === children.length - 1}
                        onClick={() => navigateTo(selectedIndex + 1)}>
                    <ChevronRightIcon fontSize="inherit" />
                </button>
            </div>
        </div>
    );

    return (
        <div className="relative flex flex-row size-full overflow-hidden">
            <AnimatePresence mode="popLayout">
                <motion.div className="size-full" key={selectedIndex}
                            initial={{ opacity: 0, x: directionUnit * 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            transition={transition}>
                    {children[selectedIndex]}
                </motion.div>
            </AnimatePresence>

            <ChevronButtons />

            {/* Ellipsis */}
            <div className="absolute bottom-0 flex flex-row justify-center w-full py-3 text-white">
                <div className="flex flex-row gap-2">
                    {Array(children.length).fill(0).map((_, index) => (
                        <motion.div key={`ellipsis-${index}`}
                                    onClick={() => navigateTo(index)}
                                    className={`${index === selectedIndex ? "w-6 h-2 bg-white" : "size-2 bg-white/80"}
                                        cursor-pointer control-shadow transition-colors`}
                                    style={{ borderRadius: "10px" }}
                                    layout transition={transition} />
                    ))}
                </div>
            </div>
            {/*<NavigationEllipsis />*/}
        </div>
    );
}