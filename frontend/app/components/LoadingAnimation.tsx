import { CircularProgress } from "@mui/material";

export default function LoadingAnimation() {
    return (
        <div className="flex items-center justify-center h-full">
            <CircularProgress />
            <span className="ml-4 text-gray-700">Preparing for take off...</span>
        </div>
    );
}