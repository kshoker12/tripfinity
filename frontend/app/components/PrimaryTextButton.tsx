import type {ReactNode} from "react";

export type PrimaryTextButtonProps = {
    text?: string;
    children?: ReactNode | ReactNode[];
    onClick: () => void;
};

export default function PrimaryTextButton({ text, children, onClick }: PrimaryTextButtonProps) {
    return (
        <button onClick={onClick} className="button-primary size-full rounded-full control-shadow overflow-hidden">
            <span className="mx-5 font-medium text-[1rem] whitespace-nowrap">
                {text ?? "Button"}
            </span>
            {children}
        </button>
    );
}
