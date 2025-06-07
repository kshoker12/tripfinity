import { useRef, type ReactNode } from "react";
import CloseIcon from "@mui/icons-material/Close";

interface DialogProps {
	open: boolean;
	setOpen: (open: boolean) => void;
	children: ReactNode;
}

export default function DashboardModal({ open, setOpen, children }: DialogProps) {
	return (
            <div className={`${!open ? 'hidden' : 'fixed'} top-20 inset-x-0 bottom-0 z-[100] bg-white animate-fadeUp`}>
                <button className="absolute top-5 right-5 z-[300] text-4xl text-gray-700 flex
                    hover:animate-[rotateModalCloseButton_0.5s_ease-in-out_forwards]"
                        onClick={() => setOpen(false)}>
                    <CloseIcon fontSize="inherit" />
                </button>
                <div className="absolute inset-0 z-[200]">
                    {children}
                </div>
            </div>
	);
}
