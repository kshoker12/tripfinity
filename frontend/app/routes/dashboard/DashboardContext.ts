import { createContext, type RefObject } from "react";
import type { DashboardConfig, DashboardWidgetType } from './shared';
import type { Optional, ReactSetter } from "~/utils/types";
import type { GridStack } from "gridstack";

export const DashboardContext = createContext<Optional<{
	config: DashboardConfig;
	setConfig: ReactSetter<DashboardConfig>;
	gridStack: RefObject<Optional<GridStack>>;
	selectedWidget: Optional<DashboardWidgetType>;
	setSelectedWidget: ReactSetter<Optional<DashboardWidgetType>>;
}>>(null);
