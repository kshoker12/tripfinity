import {
	GridStackEngine,
	type GridStackNode,
	type GridStackMoveOpts,
	type GridItemHTMLElement,
	GridStack,
	type GridStackElement,
} from 'gridstack';
import { type DashboardWidgetType, supportedWidgetSizes, dashboardWidgetDimensions, type DashboardWidgetsConfig } from './shared';
import { debugLog } from '~/utils/helpers';

export type GridStackNodeElement = Pick<GridStackNode, 'id' | 'x' | 'y' | 'w' | 'h'>;

declare module 'gridstack' {
	interface GridStackNode {
		_dirty?: boolean;
	}
	interface GridStack {
		_removeWidget(element: GridStackElement, removeDOM?: boolean, triggerEvent?: boolean): GridStack;
	}
}

GridStack.prototype._removeWidget = GridStack.prototype.removeWidget;

GridStack.prototype.removeWidget = function(element, removeDOM, triggerEvent) {
	return this._removeWidget(element, false, triggerEvent);
}

export class CustomGridStackEngine extends GridStackEngine {
	private isDragging = false;

	public beginDragging(event: Event, element: GridItemHTMLElement) {
		this.isDragging = true;
	}

	public endDragging() {
		this.isDragging = false;
	}

	public override swap(a: GridStackNode, b: GridStackNode): boolean | undefined {
		if (!this.isDragging) {
			return super.swap(a, b);
		}

    // FIXME: the swapping is a tiny bit janky
		// debugLog(`swap called on ${a.id} and ${b.id}, default swap? ${shouldSwap}`);
		// debugLog(`from (${a.x},${a.y}), to (${b.x},${b.y})`);
		const targetRect = {
			x: b.x!,
			y: b.y!,
			w: a.w!,
			h: a.h!,
		};
		let swappable =
        targetRect.x + targetRect.w <= a.grid!.getColumn() && targetRect.y + targetRect.h <= a.grid!.getRow();
    if (!swappable) {
      return super.swap(a, b);
    }
    // check if any widget is bordering the targetRect, swappable if not
		const nodesInBound: GridStackNode[] = [];
		for (const node of this.nodes) {
			if (node.id === a.id!) continue;
			// check west
			if (
				node.x! < targetRect.x &&
				node.w! > targetRect.x - node.x! &&
				targetRect.y <= node.y! &&
				node.y! < targetRect.y + targetRect.h
			) {
				swappable = false;
				break;
			}
			// check east
			if (
				node.x! < targetRect.x + targetRect.w &&
				node.w! > targetRect.x + targetRect.w - node.x! &&
				targetRect.y <= node.y! &&
				node.y! < targetRect.y + targetRect.h
			) {
				swappable = false;
				break;
			}
			// check north
			if (
				node.y! < targetRect.y &&
				node.h! > targetRect.y - node.y! &&
				targetRect.x <= node.x! &&
				node.x! < targetRect.x + targetRect.w
			) {
				swappable = false;
				break;
			}
			// check south
			if (
				node.y! < targetRect.y + targetRect.h &&
				node.h! > targetRect.y + targetRect.h - node.y! &&
				targetRect.x <= node.x! &&
				node.x! < targetRect.x + targetRect.w
			) {
				swappable = false;
				break;
			}
			// add to the list if the node is within the targetRect
			if (
				node.x! >= targetRect.x &&
				node.x! + node.w! <= targetRect.x + targetRect.w &&
				node.y! >= targetRect.y &&
				node.y! + node.h! <= targetRect.y + targetRect.h
			) {
				nodesInBound.push(node);
			}
		}

		if (swappable) {
			debugLog(
				`Swapping ${a.id} at (${a.x},${a.y}) to (${b.x},${b.y}) with nodes ${nodesInBound
					.map((node) => `${node.id!}@(${node.x},${node.y})`)
					.join(', ')}`
			);

			for (const node of nodesInBound) {
			    node.x = a.x! + (node.x! - targetRect.x!);
			    node.y = a.y! + (node.y! - targetRect.y!);
			    node._dirty = true;
			}
			a.x = targetRect.x;
			a.y = targetRect.y;
			a._dirty = true;

			return true;
		}
        return super.swap(a, b);
	}

	public override moveNodeCheck(node: GridStackNode, o: GridStackMoveOpts): boolean {
		const widgetType = node.id! as DashboardWidgetType;
		const sizeIsSupported = supportedWidgetSizes[widgetType]?.some((sizeKey) => {
			const { w, h } = dashboardWidgetDimensions[sizeKey];
			return o.w === w && o.h === h;
		});
		return sizeIsSupported && super.moveNodeCheck(node, o);
	}
}

const widgetDebugSymbols: Record<DashboardWidgetType, string> = {
	Budget: '💵',
	Chat: '💬',
	Document: '📄',
	Gallery: '📸',
	Itineraries: '📅',
	Map: '🗺️',
};

export function layoutToString(layout: GridStackNodeElement[] | DashboardWidgetsConfig) {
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
		for (let row = item.y!; row < item.y! + item.h!; row++) {
			const targetRow = layoutGrid[row];
			if (!targetRow) {
				// initialize target row if not already exist
				layoutGrid[row] = [];
			}
			for (let col = item.x!; col < item.x! + item.w!; col++) {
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
