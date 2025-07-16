import { createContext, type RefObject } from "react";
import type { DashboardConfig, DashboardWidgetsConfig, DashboardWidgetType } from './shared';
import type { Optional, ReactSetter } from "~/utils/types";
import type { GridStack } from "gridstack";

export const DashboardContext = createContext<Optional<{
	config: DashboardConfig;
	setConfig: ReactSetter<DashboardConfig>;

	gridStack: RefObject<Optional<GridStack>>;

	isDraggingWidget: boolean;
	setIsDraggingWidget: ReactSetter<boolean>;

	isWidgetsDrawerOpen: boolean;
	setIsWidgetsDrawerOpen: ReactSetter<boolean>;

	selectedWidget: Optional<DashboardWidgetType>;
	setSelectedWidget: ReactSetter<Optional<DashboardWidgetType>>;
}>>(null);
