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
						<div className="w-full sm:w-1/2 md:w-1/3 lg:w-1/6">
							<Codes />
						</div>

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
			<div className="flex flex-col w-1/2 h-full justify-around items-center">
				<h1 className="font-sans font-extrabold text-4xl text-black">
					Shared
				</h1>
			</div>
			<div className="flex flex-col w-1/2 h-full justify-around items-center">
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
			<h1>Codes</h1>
			<div className="flex">
				{/** TODO: Populate Codes dynamically */}
			</div>
		</>
	);
}

function Documents() {
	return (
		<>
			<h1>Documents</h1>
			<div className="flex">
				{/** TODO: Populate Documents dynamically */}
			</div>
		</>
	);
}

/** Individual code for AirBnB etc. **/
function Code() {
	//TODO
}

/** Individual Document to be shown in Documents section **/
function Document() {
	//TODO
}
