import React from 'react';
import Documents from '~/components/modals/DocumentModal/Documents';

/** Shared vault **/
function Shared() {
	//TODO
	return (
		<>
			{/** Codes **/}
			<div className="w-full sm:w-1/2 md:w-1/3 lg:w-1/6 h-9/10">
				<Codes />
			</div>

			{/** Separator **/}
			<div className="border-l-2 border-[#6A6767] h-6/7 mx-4 mt-8"></div>

			{/** Documents **/}
			<div className="w-full sm:w-1/2 md:w-2/3 lg:w-5/6 h-fit">
				<Documents />
			</div>
		</>
	);
}

function Codes() {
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
						<Code code="A123BC" />
						<Code code="CC1122" />
						<Code code="DD2233" />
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

interface CodeProps {
	code: string;
}

/** Individual code for AirBnB etc. **/
function Code({ code }: CodeProps) {
	//TODO
	return (
		<div className="flex w-full h-[50px] justify-between">
			<h2 className="font-bold text-2xl text-white">{code}</h2>
			<button className="bg-[#121212] text-white rounded-xl p-2 text-sm">Add/Remove People</button>
		</div>
	);
}

export default Shared;
