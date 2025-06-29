export type ButtonGroupProps<Item> = {
	titles: Record<string, Item>;
	selectedItems: Item[];
	setSelectedItems: (items: Item[]) => void;
	singleSelection?: boolean;
	allowEmptySelection?: boolean;
};

export default function ButtonGroup<Item>(props: ButtonGroupProps<Item>) {
	const { titles, selectedItems, setSelectedItems } = props;
	const { singleSelection, allowEmptySelection } = props;
	const labels = Object.keys(titles);

	function handleClick(item: Item) {
		if (singleSelection) {
			if (selectedItems[0] === item && allowEmptySelection) {
				// empty selection is enabled, deselect selected item
				setSelectedItems([]);
			} else {
				setSelectedItems([item]);
			}
		} else {
			const selectedIndex = selectedItems.findIndex((selectedItem) => selectedItem === item);
			if (selectedIndex > -1) {
				const newSelectedItems = [...selectedItems];
				newSelectedItems.splice(selectedIndex, 1);
				setSelectedItems(newSelectedItems);
			} else {
				setSelectedItems([...selectedItems, item]);
			}
		}
	}

	function isSelected(item: Item) {
		return (selectedItems.length > 0) && selectedItems.includes(item);
	}

	return (
		<div className="flex gap-3 h-full text-[1rem]">
			{labels.map((label) => {
				const item = titles[label];
				return (
					<div key={label} className={`w-fit rounded-full border-sage border-[2px] control-shadow
                        ${isSelected(item) ? 'text-white bg-sage' : 'text-sage'} transition-all`}
					>
						<button onClick={() => handleClick(item)}
                                className="size-full px-3.5 font-medium cursor-pointer">
							<span className="whitespace-nowrap">{label}</span>
						</button>
					</div>
				);
			})}
		</div>
	);
}
