import React, { useState } from 'react';
import Dialog from '../Dialog';
import ChatBanner from '../chat/ChatBanner';
import ChatMessages from '../chat/ChatMessages';
import ChatControls from '../chat/ChatControls';

export default function Chat() {
	return (
		<>
			<div className="flex flex-col items-center h-full w-full border-[#E0D8D8] border-2 rounded-xl overflow-hidden">
				<ChatBanner />
				<ChatMessages />
				<ChatControls />
			</div>
		</>
	);
}
