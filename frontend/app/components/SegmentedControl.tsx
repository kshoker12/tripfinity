export type SegmentedControlProps<Item> = {
    titles: Record<string, Item>;
    selectedItem: Item;
    setSelectedItem: (item: Item) => void;
};

export default function SegmentedControl<Item>({ titles, selectedItem, setSelectedItem }: SegmentedControlProps<Item>) {
    const labels = Object.keys(titles);
    const selectedIndex = labels.findIndex((label) => titles[label] === selectedItem);
    const pillWidth = 100 / labels.length;

    return (
        <div className="relative flex flex-row justify-evenly size-full bg-sage/15 rounded-full control-shadow">
            <div className="absolute inset-0 rounded-full bg-sage transition-all"
                 style={{ width: `${pillWidth}%`, left: `${pillWidth * selectedIndex}%` }}></div>
            {labels.map((label) => {
                const item = titles[label];
                const handleClick = () => setSelectedItem(item);
                return (
                    <button key={label} onClick={handleClick}
                            className={`w-full z-10 font-medium ${selectedItem === item ? "text-white" : "text-black"}
                                        transition-all`}>
                        <span>{label}</span>
                    </button>
                );
            })}
        </div>
    );
}
