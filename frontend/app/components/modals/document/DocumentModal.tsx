import React, { useState } from 'react';
import SegmentedControl from '~/components/shared/SegmentedControl';
import DrawerView from './DrawerView';
import { ViewType } from '~/types/documentTypes';

export default function DocumentModal() {
	const [buttonSelected, setButtonSelected] = useState(ViewType.Shared);

	return (
		<div className="flex bg-white w-full h-full rounded-xl p-4">
			<div className="flex-column w-full h-full justify-start items-center">
				<div className="flex justify-between w-full h-1/10 items-center pr-20">
					<div className="flex items-center font-bold text-4xl">
						<h1>Document Drawer</h1>
					</div>

					{/** Top frame with Shared vs Personal **/}
					<div className="flex justify-center w-6/25 h-[3em] items-center ">
						<SegmentedControl
							titles={{
								Shared: ViewType.Shared,
								Personal: ViewType.Personal,
							}}
							selectedItem={buttonSelected}
							setSelectedItem={setButtonSelected}
						/>
					</div>
				</div>

				{/** Bottom frame with Documents & Codes pieces **/}
				<div className="flex justify-center w-full h-5/6 items-start">
					<DrawerView type={buttonSelected} />
				</div>
			</div>
		</div>
	);
}
