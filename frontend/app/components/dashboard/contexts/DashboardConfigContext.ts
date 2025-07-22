import { createContext } from "react";
import type { DashboardConfig } from "~/components/dashboard/shared";
import type { Optional, ReactSetter } from "~/utils/types";

export const DashboardConfigContext = createContext<Optional<{
    dashboardConfig: DashboardConfig;
    setDashboardConfig: ReactSetter<DashboardConfig>;
}>>(null);
