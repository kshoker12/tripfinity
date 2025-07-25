import { GridStack, type GridStackElement, type GridStackNode } from 'gridstack';
import { dashboardWidgetDimensions, type DashboardWidgetsConfig, type DashboardWidgetType } from '../shared';

declare module 'gridstack' {
	interface GridStackNode {
		_dirty?: boolean;
	}
	interface GridStack {
		_removeWidget(element: GridStackElement, removeDOM?: boolean, triggerEvent?: boolean): GridStack;
	}
}

GridStack.prototype._removeWidget = GridStack.prototype.removeWidget;

GridStack.prototype.removeWidget = function (element, removeDOM, triggerEvent) {
	return this._removeWidget(element, false, triggerEvent);
};

export type GridStackNodeElement = Pick<GridStackNode, 'id' | 'x' | 'y' | 'w' | 'h'>;

const widgetDebugSymbols: Record<DashboardWidgetType, string> = {
	Budget: '💵',
	Chat: '💬',
	Document: '📄',
	Gallery: '📸',
	Itineraries: '📅',
	Map: '🗺️',
};

export function layoutToString(layout: GridStackNodeElement[] | DashboardWidgetsConfig): string {
	const layoutGrid: string[][] = [];
	const overlaps: { row: number; col: number; i1: string; i2: string }[] = [];

	let layouts: GridStackNodeElement[];
	if (Array.isArray(layout)) {
		layouts = layout;
	} else {
		layouts = Object.entries(layout).flatMap(([widgetTypeKey, widgetConfig]) => {
			if (!widgetConfig) return [];
			const { w, h } = dashboardWidgetDimensions[widgetConfig.sizeLabel];
			const { x, y } = widgetConfig.position;
			return { id: widgetTypeKey, w, h, x, y };
		});
	}
	for (const item of layouts) {
        const w = item.w ?? 1;
        const h = item.h ?? 1;
		for (let row = item.y!; row < item.y! + h; row++) {
			const targetRow = layoutGrid[row];
			if (!targetRow) {
				// initialize target row if not already exist
				layoutGrid[row] = [];
			}
			for (let col = item.x!; col < item.x! + w; col++) {
				const existingItem = layoutGrid[row][col];
				const symbol = widgetDebugSymbols[item.id! as DashboardWidgetType] ?? '⬛️';
				if (existingItem) {
					// there's an overlap
					overlaps.push({ row: row, col: col, i1: existingItem, i2: symbol });
				} else {
					layoutGrid[row][col] = symbol;
				}
			}
		}
	}
	const overlapClauses: string[] = [];
	for (const { row, col, i1, i2 } of overlaps) {
		layoutGrid[row][col] = '❌';
		overlapClauses.push(`${i1} x ${i2}`);
	}
	return (
		layoutGrid
			.map((row) => {
				return row ? Array.from(row, (item, index) => (index in row ? item : '\u3000')).join('') : '\n';
			})
			.join('\n') + (overlapClauses.length > 0 ? `\n${'-'.repeat(10)}\n` + overlapClauses.join(', ') : '')
	);
}

export function isLayoutValid(layout: GridStackNodeElement[] | DashboardWidgetsConfig): boolean {
	// it suffices to simply check if the layout has overlapping widgets

	const layoutGrid: number[][] = [];

	let layouts: GridStackNodeElement[];
	if (Array.isArray(layout)) {
		layouts = layout;
	} else {
		layouts = Object.entries(layout).flatMap(([widgetTypeKey, widgetConfig]) => {
			if (!widgetConfig) return [];
			const { w, h } = dashboardWidgetDimensions[widgetConfig.sizeLabel];
			const { x, y } = widgetConfig.position;
			return { id: widgetTypeKey, w, h, x, y };
		});
	}
	for (const item of layouts) {
		for (let row = item.y!; row < item.y! + item.h!; row++) {
			const targetRow = layoutGrid[row];
			if (!targetRow) {
				// initialize target row if not already exist
				layoutGrid[row] = [];
			}
			for (let col = item.x!; col < item.x! + item.w!; col++) {
				const existingItem = layoutGrid[row][col];
				if (existingItem) {
					// there's an overlap
					return false;
				}
				layoutGrid[row][col] = 1;
			}
		}
	}
	return true;
}

// export function compareNodes(nodes1: GridStackNodeElement[], nodes2: GridStackNodeElement[]): boolean {

// }

export function compareLayout(layout1: DashboardWidgetsConfig, layout2: DashboardWidgetsConfig): boolean {
	if (Object.keys(layout1).length !== Object.keys(layout2).length) {
		return false;
	}
	for (const [widgetTypeKey, widgetConfig1] of Object.entries(layout1)) {
		const widgetType = widgetTypeKey as DashboardWidgetType;
		const widgetConfig2 = layout2[widgetType];
		if (widgetConfig1 && widgetConfig2) {
			// both are not null
			const { x: x1, y: y1 } = widgetConfig1.position;
			const { x: x2, y: y2 } = widgetConfig2.position;
			if (x1 !== x2 || y1 !== y2 || widgetConfig1.sizeLabel !== widgetConfig2.sizeLabel) {
				return false;
			}
		} else if (!widgetConfig1 && !widgetConfig2) {
			continue;
		} else {
			// only one is null
			return false;
		}
	}
	return true;
}
