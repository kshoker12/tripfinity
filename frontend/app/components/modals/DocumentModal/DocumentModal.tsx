import React, { useState } from 'react';
import Personal from '~/components/modals/DocumentModal/PersonalView';
import Shared from '~/components/modals/DocumentModal/SharedView';
import SegmentedControl from '~/components/SegmentedControl';

export enum ViewType {
	shared,
	personal,
}

export default function DocumentModal() {
	const [buttonSelected, setButtonSelected] = useState(ViewType.shared);

	// console.log('documentModal', buttonSelected);

	const renderContent = () => {
		switch (buttonSelected) {
			case ViewType.personal:
				return <Personal />;
			case ViewType.shared:
				return <Shared />;
		}
	};

	return (
		<div className="flex bg-white w-full h-full rounded-xl p-4">
			<div className="flex flex-col w-full h-full justify-start items-center">
				<div className="flex justify-between w-full h-1/10 items-center pr-20">
					<div className="flex flex-row items-center font-bold text-4xl">
						<h1>Document Drawer</h1>
					</div>

					{/** Top frame with Shared vs Personal **/}
					<div className="flex justify-center w-6/25 h-[3em] items-center ">
						<SegmentedControl
							titles={{
								Shared: ViewType.shared,
								Personal: ViewType.personal,
							}}
							selectedItem={buttonSelected}
							setSelectedItem={setButtonSelected}
						/>
					</div>
				</div>

				{/** Bottom frame with Documents & Codes pieces **/}
				<div className="flex justify-center w-full h-5/6 items-start">{renderContent()}</div>
			</div>
		</div>
	);
}
