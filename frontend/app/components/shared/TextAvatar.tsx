type TextAvatarProps = {
	text: string;
	onClick?: () => void;
	color?: string;
	additionalStyle?: string;
};

export default function TextAvatar({ text, onClick, color, additionalStyle }: TextAvatarProps) {
	return (
		<button
			className={`flex-row-center size-10 shrink-0 p-2
				rounded-full control-shadow select-none
		    	${color ?? 'bg-gray-600'} ${additionalStyle ?? ''}`}
			onClick={onClick}
		>
			<span className="font-semibold text-gray-700">{text}</span>
		</button>
	);
}
