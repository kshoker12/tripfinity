import React from 'react';

export default function TextAvatar({ text, color, additionalStyling }: { text: string; color: string; additionalStyling: string }) {
	return (
		<button className={`${color} flex-row-center p-2 rounded-full control-shadow w-10 h-10 flex-shrink-0 ${additionalStyling}`}>
			<span className="font-semibold text-gray-700">{text}</span>
		</button>
	);
}
