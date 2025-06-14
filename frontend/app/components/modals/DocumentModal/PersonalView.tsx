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
			<div className="w-full sm:w-1/2 md:w-2/3 lg:w-5/6 h-fit">
				<Documents view={ViewType.personal} />
			</div>
		</>
	);
}

function PersonalCodes() {
	const addCode = () => {
		//TODO open dialog to add a new code
	};

	return (
		<>
			<h1 className="font-sans font-bold text-white">Codes</h1>
			<div className="flex flex-col bg-[#121212] w-full h-full rounded-xl justify-start p-4">
				<div className="flex flex-col justify-between w-full h-full">
					<div>
						{/** TODO: Populate Codes dynamically */}
						<PersonalCode code="T3L222" />
						<PersonalCode code="ABRA K" />
						<PersonalCode code="HELLOW" />
					</div>

					<div className="flex justify-center w-full mb-2">
						<button className="bg-gray-800 text-white w-19/20 rounded-xl font-bold text-3xl p-3" onClick={addCode}>
							+
						</button>
					</div>
				</div>
			</div>
		</>
	);
}

interface PersonalCodeProps {
	code: string;
}

function PersonalCode({ code }: PersonalCodeProps) {
	return (
		<div className="flex w-full h-[50px] justify-between">
			<h2 className="font-bold text-2xl text-white">{code}</h2>
		</div>
	);
}

export default Personal;
