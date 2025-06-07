import React, { useState } from 'react';
import DashboardModal from '../DashboardModal';
import ChatBanner from '../chat/ChatBanner';
import ChatMessages from '../chat/ChatMessages';
import ChatControls from '../chat/ChatControls';

export default function Chat() {
	return (
		<>
			<div className="flex flex-col items-center h-[40rem] w-full control-shadow rounded-xl overflow-hidden">
				<ChatBanner />
				<ChatMessages />
				<ChatControls />
			</div>
		</>
	);
}
