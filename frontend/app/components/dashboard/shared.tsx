import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { budgetPreviewSizes } from '~/components/widgets/BudgetWidget';
import { chatPreviewSizes } from '~/components/widgets/ChatWidget';
import { documentPreviewSizes } from '~/components/widgets/DocumentWidget';
import { galleryPreviewSizes } from '~/components/widgets/GalleryWidget';
import { itinerariesPreviewSizes } from '~/components/widgets/ItinerariesWidget';
import { mapPreviewSizes } from '~/components/widgets/MapWidget';
import type { Optional } from '~/utils/types';

export type DashboardGridPosition = {
	x: number;
	y: number;
};

export type DashboardGridSize = {
	w: number;
	h: number;
};

export const dashboardWidgetTypes = ['Budget', 'Chat', 'Document', 'Gallery', 'Itineraries', 'Map'] as const;
export type DashboardWidgetType = (typeof dashboardWidgetTypes)[number];

export const dashboardWidgetSizes = ['small', 'medium', 'large', 'huge'] as const;
export type DashboardWidgetSize = (typeof dashboardWidgetSizes)[number];

export const dashboardWidgetDimensions: Record<DashboardWidgetSize, DashboardGridSize> = {
	small: { w: 1, h: 1 },
	medium: { w: 2, h: 1 },
	large: { w: 2, h: 2 },
	huge: { w: 2, h: 3 },
};

export const supportedWidgetSizes: Record<DashboardWidgetType, DashboardWidgetSize[]> = {
	Budget: budgetPreviewSizes,
	Chat: chatPreviewSizes,
	Document: documentPreviewSizes,
	Gallery: galleryPreviewSizes,
	Itineraries: itinerariesPreviewSizes,
	Map: mapPreviewSizes,
};

export type DashboardConfig = {
	widgets: DashboardWidgetsConfig;
};

export type DashboardWidgetInfo = {
	sizeLabel: DashboardWidgetSize;
	position: Optional<DashboardGridPosition>;
};

export type DashboardWidgetsConfig = Record<
	DashboardWidgetType,
	Optional<{
		sizeLabel: DashboardWidgetSize;
		position: DashboardGridPosition;
	}>
>;

export function makeDefaultDashboardConfig(): DashboardConfig {
	return {
		widgets: makeDefaultDashboardWidgetConfigs()
	};
}

export function makeDefaultDashboardWidgetConfigs(): DashboardWidgetsConfig {
	return {
		Chat: {
			sizeLabel: 'huge',
			position: { x: 0, y: 0 },
		},
		Itineraries: {
			sizeLabel: 'large',
			position: { x: 2, y: 0 },
		},
		Map: {
			sizeLabel: 'small',
			position: { x: 4, y: 0 },
		},
		Budget: {
			sizeLabel: 'medium',
			position: { x: 2, y: 2 },
		},
		Document: {
			sizeLabel: 'medium',
			position: { x: 4, y: 1 },
		},
		Gallery: {
			sizeLabel: 'medium',
			position: { x: 4, y: 2 },
		},
	};
}

type GridStackItemProps = {
    children: ReactNode;
    [prop: string]: any;
};

const CustomDiv = ({ children, ...props }: GridStackItemProps) => {
    return <div {...props}>{children}</div>;
};

export const MotionGridItemDiv = motion.create(CustomDiv);
