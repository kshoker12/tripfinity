import ChatBanner from '../modals/chat/ChatBanner';
import ChatMessages from '../modals/chat/ChatMessages';
import ChatControls from '../modals/chat/ChatControls';
import type { DashboardWidgetProps } from '~/routes/dashboard/Dashboard';
import type { DashboardWidgetSize } from '~/routes/dashboard/shared';

export default function ChatWidget({ config }: DashboardWidgetProps) {
	return (
		<div className="flex flex-col size-full rounded-[inherit] control-shadow overflow-hidden">
			<ChatBanner />
			<ChatMessages />
			<ChatControls />
		</div>
	);
}

export const chatPreviewSizes: DashboardWidgetSize[] = ['large', 'huge'];
