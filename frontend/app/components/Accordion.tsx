import {type JSX, useEffect, useState} from "react";
import {AnimatePresence, LayoutGroup, motion} from "motion/react";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

import {v4 as uuid} from "uuid";
import {cubicBezier} from "motion";

type AccordionProps = {
    summary: JSX.Element | string;
    children?: JSX.Element | JSX.Element[];
    isInitiallyExpanded?: boolean;
    setIsExpanded?: (isExpanded: boolean) => void;
};

export function Accordion({ summary, children, isInitiallyExpanded, setIsExpanded }: AccordionProps) {
    const [expanded, setExpanded] = useState(isInitiallyExpanded ?? false);

    const handleExpand = () => {
        const newExpanded = !expanded;
        setExpanded(newExpanded);
        if (setIsExpanded) {
            setIsExpanded(newExpanded);
        }
    };

    return (
        <motion.div
            className="relative flex flex-col gap-2 py-3 control-shadow text-[1rem]"
            style={{ borderRadius: "20px", boxShadow: "0px 1px 6px 0px #00000040" }}
            layout
        >
            <AnimatePresence mode="popLayout">
                <motion.div className="flex flex-row justify-between px-4 cursor-pointer"
                            key="accordionSummary"
                            onClick={handleExpand}
                            layout
                >
                    {summary}
                    <span className={`${expanded ? "rotate-180" : "rotate-0"} transition-all duration-500 ease-[cubic-bezier(0.8,0,0.2,1)]`}>
                        <ExpandMoreIcon />
                    </span>
                </motion.div>
                {expanded && (
                    <motion.div className="flex flex-col my-2"
                                key="accordionContentContainer"
                                initial={{ y: -10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: -10, opacity: 0 }}
                                transition={{ delay: 0.05 }}
                                layout
                    >
                        {children}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};