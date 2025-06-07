import type {ReactNode} from "react";

export type PrimaryTextButtonProps = {
    text?: string;
    children?: ReactNode | ReactNode[];
    onClick: () => void;
};

export default function PrimaryTextButton({ text, children, onClick }: PrimaryTextButtonProps) {
    return (
        <div className="w-fit min-w-fit h-full button-primary rounded-full control-shadow">
            <button onClick={onClick} className="size-full">
                <span className="mx-5 font-medium text-[1rem]">
                    {text ?? "Button"}
                    {children}
                </span>
            </button>
        </div>
    );
}
