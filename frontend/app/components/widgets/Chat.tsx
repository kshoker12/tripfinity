import React, { useState } from 'react';
import DashboardModal from '../DashboardModal';
import ChatBanner from '../modals/chat/ChatBanner';
import ChatMessages from '../modals/chat/ChatMessages';
import ChatControls from '../modals/chat/ChatControls';

export default function Chat() {
	return (
		<>
			<div className="flex-column items-center size-full control-shadow rounded-xl overflow-hidden">
				<ChatBanner />
				<ChatMessages />
				<ChatControls />
			</div>
		</>
	);
}
