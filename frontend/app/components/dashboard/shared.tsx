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

function getDashboardMaxWidth(widgetType: DashboardWidgetType) {
	return supportedWidgetSizes[widgetType].reduce((maxWidth, sizeLabel) => {
		const width = dashboardWidgetDimensions[sizeLabel].w;
		return width > maxWidth ? width : maxWidth;
	}, -Infinity);
}

// TODO: potentially memoize this to improve performance, optimization is only necessary if
//       this function is frequently invoked by the custom gridstack engine
// export function getDashboardMaxHeight(widgetType: DashboardWidgetType, currentSize: DashboardGridSize) {
// 	// get all heights with the current width
// 	const heights = supportedWidgetSizes[widgetType].flatMap((sizeLabel) => {
// 		const { w, h } = dashboardWidgetDimensions[sizeLabel];
// 		return w === currentSize.w ? h : [];
// 	});
// 	// return the max height
// 	return heights.reduce((maxHeight, height) => {
// 		return height > maxHeight ? height : maxHeight;
// 	}, currentSize.h);
// }

export const dashboardWidgetMaxWidth: Record<DashboardWidgetType, number> = {
	Budget: getDashboardMaxWidth('Budget'),
	Chat: getDashboardMaxWidth('Chat'),
	Document: getDashboardMaxWidth('Document'),
	Gallery: getDashboardMaxWidth('Gallery'),
	Itineraries: getDashboardMaxWidth('Itineraries'),
	Map: getDashboardMaxWidth('Map'),
};

// FIXME: at the moment, dynamic size constraint is not possible with GridStack,
//		  using static gs-max-h for now
function getDashboardMaxHeight(widgetType: DashboardWidgetType) {
	return supportedWidgetSizes[widgetType].reduce((maxHeight, sizeLabel) => {
		const height = dashboardWidgetDimensions[sizeLabel].h;
		return height > maxHeight ? height : maxHeight;
	}, -Infinity);
}

export const dashboardWidgetMaxHeight: Record<DashboardWidgetType, number> = {
	Budget: getDashboardMaxHeight('Budget'),
	Chat: getDashboardMaxHeight('Chat'),
	Document: getDashboardMaxHeight('Document'),
	Gallery: getDashboardMaxHeight('Gallery'),
	Itineraries: getDashboardMaxHeight('Itineraries'),
	Map: getDashboardMaxHeight('Map'),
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
