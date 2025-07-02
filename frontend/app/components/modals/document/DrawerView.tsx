import React from 'react';
import Documents from '~/components/modals/document/Documents';
import Codes from '~/components/modals/document/Codes';
import type { ViewType } from '~/types/documentTypes';

/** Drawer View **/
function DrawerView({ type }: { type: ViewType }) {
	//TODO
	return (
		<>
			{/** Codes **/}
			<div className="w-full sm:w-1/2 md:w-1/3 lg:w-1/6 h-9/10">
				<Codes view={type} />
			</div>

			{/** Separator **/}
			<div className="border-l-2 border-[#6A6767] h-6/7 mx-4 mt-8"></div>

			{/** Documents **/}
			<div className="w-full sm:w-1/2 md:w-2/3 lg:w-5/6 h-9/10">
				<Documents view={type} />
			</div>
		</>
	);
}

export default DrawerView;
