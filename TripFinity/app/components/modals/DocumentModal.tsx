import React from 'react';

export default function DocumentModal() {
	return (
			<div className="flex bg-[#262626] w-[800vh] max-w-7xl h-[75vh] rounded-xl p-4">
				<div className="flex flex-col w-full h-full justify-start items-center">

					{/** Top frame with Shared vs Personal **/}
					<div className="flex justify-center w-7/8 h-1/6 items-center">
						<VaultSelection />
					</div>

					{/** Bottom frame with Documents & Codes pieces **/}
					<div className="flex justify-center w-full h-5/6 items-start">
						{/** Codes **/}
						<div className="w-full sm:w-1/2 md:w-1/3 lg:w-1/6 h-9/10">
							<Codes />
						</div>

						{/** Separator **/}
						<div className="border-l-2 border-[#6A6767] h-6/7 mx-4 mt-8"></div>

						{/** Documents **/}
						<div className="w-full sm:w-1/2 md:w-2/3 lg:w-5/6">
							<Documents />
						</div>
					</div>
				</div>
			</div>
	);
}


/** This decides which vault you are currently viewing **/
function VaultSelection() {
	return (
		<div className="flex justify-center w-full h-full bg-[#D9D9D9] rounded-xl">
			<div className="flex flex-col w-1/2 h-full justify-around items-center cursor-pointer">
				<h1 className="font-sans font-extrabold text-4xl text-black">
					Shared
				</h1>
			</div>
			<div className="flex flex-col w-1/2 h-full justify-around items-center cursor-pointer">
				<h1 className="font-sans font-extrabold text-4xl text-black">
					Personal
				</h1>
			</div>
		</div>
	);
}

function Codes() {
	return (
		<>
			<h1 className="font-sans font-bold">Codes</h1>
			<div className="flex flex-col bg-[#121212] w-full h-full rounded-xl justify-start">
				{/** TODO: Populate Codes dynamically */}
				<Code code="A123BC" />
				<Code code="CC1122" />
				<Code code="DD2233" />
			</div>
		</>
	);
}

function Documents() {
	return (
		<>
			<h1 className="font-sans font-bold">Documents</h1>
			<div className="flex">
				{/** TODO: Populate Documents dynamically */}
			</div>
		</>
	);
}

interface CodeProps {
	code: string;
}
/** Individual code for AirBnB etc. **/
function Code({code}: CodeProps) {
	//TODO: make this dynamic rather than the static example right now
	return (
		<div className="flex w-full h-[50px] justify-between">
			<h2 className="font-bold text-2xl">{code}</h2>
			<button className="bg-[#121212] text-white rounded-xl p-2">
				Add/Remove People
			</button>
		</div>

	);
}

interface DocumentProps {
	width: number;
	height: number;
}

/** Individual Document to be shown in Documents section **/
function Document({width, height}: DocumentProps) {
	//TODO
}
