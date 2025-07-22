import { createContext, type RefObject } from "react";
import type { DashboardConfig, DashboardWidgetType } from '../shared';
import type { Optional, ReactSetter } from "~/utils/types";
import type { GridStack } from "gridstack";

export const DashboardContentContext = createContext<Optional<{
	gridStack: RefObject<Optional<GridStack>>;

	widgetInDrag: Optional<DashboardWidgetType>;
	setWidgetInDrag: ReactSetter<Optional<DashboardWidgetType>>;

	widgetInResize: Optional<DashboardWidgetType>;
	setWidgetInResize: ReactSetter<Optional<DashboardWidgetType>>;

	isWidgetsDrawerOpen: boolean;
	setIsWidgetsDrawerOpen: ReactSetter<boolean>;

	selectedWidget: Optional<DashboardWidgetType>;
	setSelectedWidget: ReactSetter<Optional<DashboardWidgetType>>;
}>>(null);
