import React from 'react';
import Documents from '~/components/modals/document/Documents';
import Codes from '~/components/modals/document/Codes';
import type { ViewType } from '~/types/documentTypes';

/** Drawer View **/
function DrawerView({ type }: { type: ViewType }) {
	return (
		<div className="flex flex-col lg:flex-row w-full h-full">
			{/* Codes Section */}
			<div className="w-full lg:w-1/4 h-full p-6">
				<Codes view={type} />
			</div>

			{/* Modern Divider */}
			<div className="hidden lg:block w-px h-full bg-gradient-to-b from-transparent via-gray-200 to-transparent mx-2"></div>

			{/* Documents Section */}
			<div className="w-full lg:w-3/4 h-full p-6">
				<Documents view={type} />
			</div>
		</div>
	);
}

export default DrawerView;
