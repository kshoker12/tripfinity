import type { ReactNode } from 'react';

export type PrimaryTextButtonProps = {
	text?: string;
	children?: ReactNode | ReactNode[];
	onClick: () => void;
	fullSize?: boolean
};

export default function PrimaryTextButton({ text, children, onClick, ...options }: PrimaryTextButtonProps) {
	const { fullSize } = options;
	return (
		<button onClick={onClick} className={`button-primary ${fullSize ? 'size-full' : ''}
			rounded-full control-shadow select-none overflow-hidden bg-gradient-to-r from-sage to-emerald-700 hover:from-sage hover:to-emerald-800`}
		>
			<span className="mx-5 font-medium text-[1rem] whitespace-nowrap">{text ?? 'Button'}</span>
			{children}
		</button>
	);
}
