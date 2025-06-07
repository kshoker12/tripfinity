import React from "react";

export type ButtonGroupProps<Item> = {
    titles: Record<string, Item>;
    selectedItems: Item | Item[] | null;
    setSelectedItems: (items: Item[]) => void;
    allowEmptySelection?: boolean;
};

export default function ButtonGroup<Item>(props: ButtonGroupProps<Item>) {
    const { titles, selectedItems, setSelectedItems, allowEmptySelection } = props;
    const singleSelection = !Array.isArray(selectedItems);
    const labels = Object.keys(titles);

    function handleClick(item: Item) {
        if (singleSelection) {
            if (selectedItems === item && allowEmptySelection) {
                // empty selection is enabled, deselect selected item
                setSelectedItems([]);
            } else {
                setSelectedItems([item]);
            }
        } else {
            const selectedIndex = selectedItems.findIndex((selectedItem) => selectedItem === item);
            if (selectedIndex > -1) {
                selectedItems.splice(selectedIndex, 1);
                setSelectedItems(selectedItems);
            } else {
                setSelectedItems([...selectedItems, item]);
            }
        }
    }

    function isSelected(item: Item) {
        return (selectedItems !== null) &&
            (singleSelection ? (selectedItems === item) : (selectedItems.includes(item)));
    }

    return (
        <div className="flex flex-row gap-3 h-full text-[1rem]">
            {labels.map((label) => {
                const item = titles[label];
                return (
                    <div className={`w-fit rounded-full border-sage border-[2px] control-shadow
                        ${isSelected(item) ? "text-white bg-sage" : "text-sage"} transition-all`}>
                        <button key={label} onClick={() => handleClick(item)}
                                className={`size-full px-3.5 font-medium`}>
                            <span className="whitespace-nowrap">{label}</span>
                        </button>
                    </div>
                );
            })}
        </div>
    );
}