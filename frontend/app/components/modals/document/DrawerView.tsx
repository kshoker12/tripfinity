import React from 'react';
import Documents from '~/components/modals/document/Documents';
import Codes from '~/components/modals/document/Codes';
import type { ViewType } from '~/types/documentTypes';

/** Drawer View **/
function DrawerView({ type }: { type: ViewType }) {
	//TODO
	return (
		<div className="flex flex-col lg:flex-row w-full h-full">
			<div className="w-full lg:w-1/4 xl:w-1/5 h-auto lg:h-full mb-4 lg:mb-0">
				<Codes view={type} />
			</div>

			<div className="hidden lg:block border-l-2 border-[#6A6767] h-full mx-4"></div>

			<div className="w-full lg:w-3/4 xl:w-4/5 h-full">
				<Documents view={type} />
			</div>
		</div>
	);
}

export default DrawerView;
