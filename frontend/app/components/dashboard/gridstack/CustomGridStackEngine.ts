import { GridStackEngine, type GridStackNode, type GridStackMoveOpts, type GridItemHTMLElement } from 'gridstack';
import { type DashboardWidgetType, supportedWidgetSizes, dashboardWidgetDimensions } from '../shared';
import { debugLog } from '~/utils/helpers';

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
		// debugLog(`swap called on ${a.id} and ${b.id} from (${a.x},${a.y}), to (${b.x},${b.y})`);

		// return super.swap(a, b);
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
			// if (node.id === a.id!) continue;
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

		attemptSwap: {
			if (!swappable) {
				break attemptSwap;
			}

			debugLog(
				`Swapping ${a.id} at (${a.x},${a.y}) to (${b.x},${b.y}) with nodes ${nodesInBound
					.map((node) => `${node.id!}@(${node.x},${node.y})`)
					.join(', ')}`
			);

			// also check if the target rect has been filled completely
			const targetGrid: number[][] = [];
			for (const node of nodesInBound) {
				// use coordinates relative to the targetRect
				const baseX = node.x! - targetRect.x;
				const baseY = node.y! - targetRect.y;
				for (let row = baseY; row < baseY + node.h!; row++) {
					let rowGrid = targetGrid[row];
					if (!rowGrid) {
						rowGrid = [];
						targetGrid[row] = rowGrid;
					}
					for (let col = baseX; col < baseX + node.w!; col++) {
						rowGrid[col] = 1;
					}
				}
			}
			// ensuring that all rows are of the same width as targetRect
			if (targetGrid.some((row) => row.length !== targetRect.w)) {
				swappable = false;
				break attemptSwap;
			}
			// check if there are unfilled slots in targetGrid, not swappable if found
			Array.from(targetGrid, (row) => {
				if (!row) {
					swappable = false;
					return [];
				}
				return Array.from(row, (element) => {
					if (!element) {
						swappable = false;
						return 0;
					}
					return element;
				});
			});

			if (!swappable) {
				break attemptSwap;
			}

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
		if (!o.resizing) {
			return super.moveNodeCheck(node, o);
		}
		const widgetType = node.id! as DashboardWidgetType;
		const sizeIsSupported = supportedWidgetSizes[widgetType]?.some((sizeKey) => {
			const { w, h } = dashboardWidgetDimensions[sizeKey];
			return o.w === w && o.h === h;
		});
		return sizeIsSupported && super.moveNodeCheck(node, o);
	}
}
