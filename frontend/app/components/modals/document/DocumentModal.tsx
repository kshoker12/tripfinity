import React, { useState } from 'react';
import SegmentedControl from '~/components/shared/SegmentedControl';
import DrawerView from './DrawerView';
import { ViewType } from '~/types/documentTypes';

export default function DocumentModal() {
	const [buttonSelected, setButtonSelected] = useState(ViewType.Shared);

	return (
		<div className="flex bg-white w-full h-full rounded-lg sm:rounded-xl p-2 sm:p-3 lg:p-4">
			<div className="flex-column w-full h-full justify-start items-center">
				<div className="flex flex-col sm:flex-row justify-between w-full h-auto sm:h-1/10 items-center pr-0 sm:pr-10 lg:pr-20 mb-4 sm:mb-0">
					<div className="flex items-center font-bold text-xl sm:text-2xl lg:text-3xl xl:text-4xl mb-3 sm:mb-0">
						<h1>Document Drawer</h1>
					</div>

					{/** Top frame with Shared vs Personal **/}
					<div className="flex justify-center w-full sm:w-6/25 h-[2.5em] sm:h-[3em] items-center">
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
