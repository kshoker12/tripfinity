import React from 'react';
import Documents from '~/components/modals/DocumentModal/Documents';
import Codes from '~/components/modals/DocumentModal/Codes';
import { ViewType } from '~/components/modals/DocumentModal/DocumentModal';

/** Personal vault **/
function Personal() {
	//TODO
	return (
		<>
			{/** Codes **/}
			<div className="w-full sm:w-1/2 md:w-1/3 lg:w-1/6 h-9/10">
				<Codes view={ViewType.personal} />
			</div>

			{/** Separator **/}
			<div className="border-l-2 border-[#6A6767] h-6/7 mx-4 mt-8"></div>

			{/** Documents **/}
			<div className="w-full sm:w-1/2 md:w-2/3 lg:w-5/6 h-9/10">
				<Documents view={ViewType.personal} />
			</div>
		</>
	);
}

export default Personal;
