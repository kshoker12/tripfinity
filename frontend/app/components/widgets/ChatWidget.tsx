import ChatBanner from '../modals/chat/ChatBanner';
import ChatMessages from '../modals/chat/ChatMessages';
import ChatControls from '../modals/chat/ChatControls';
import type { DashboardWidgetProps } from '~/routes/Dashboard';
import type { DashboardWidgetSize } from '~/components/dashboard/shared';

export const chatPreviewSizes: DashboardWidgetSize[] = ['large', 'huge'];

export default function ChatWidget({ config }: DashboardWidgetProps) {
	return (
		<div className="flex flex-col size-full rounded-[inherit] overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-50 border border-gray-100">
			{/* Modern Header */}
			<div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
				<div className="flex items-center space-x-3">
					<div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
						<i className="fas fa-comments text-sm" />
					</div>
					<div>
						<h3 className="font-semibold text-sm">Team Chat</h3>
						<p className="text-xs text-blue-100">Stay connected with your team</p>
					</div>
				</div>
				<ChatBanner />
			</div>
			
			{/* Messages Area */}
			<ChatMessages />
			
			{/* Controls */}
			<ChatControls />
		</div>
	);
}
