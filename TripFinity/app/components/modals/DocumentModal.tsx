import React, {useState} from 'react';

export default function DocumentModal() {
	const [buttonSelected, setButtonSelected] = useState('shared');

	console.log("documentModal", buttonSelected);

	const renderContent = () => {
		switch(buttonSelected) {
			case 'personal':
				return <Personal />;
			case 'shared':
				return <Shared />;
		}
	}

	return (
			<div className="flex bg-[#262626] w-[800vh] max-w-7xl h-[75vh] rounded-xl p-4">
				<div className="flex flex-col w-full h-full justify-start items-center">

					{/** Top frame with Shared vs Personal **/}
					<div className="flex justify-center w-7/8 h-1/6 items-center">
						<VaultSelection buttonSelected={buttonSelected} setButtonSelect={setButtonSelected}/>
					</div>

					{/** Bottom frame with Documents & Codes pieces **/}
					<div className="flex justify-center w-full h-5/6 items-start">
						{renderContent()}
					</div>
				</div>
			</div>
	);
}

interface SelectionProps {
	buttonSelected: string,
	setButtonSelect: React.Dispatch<React.SetStateAction<string>>
}

/** This decides which vault you are currently viewing **/
function VaultSelection({buttonSelected, setButtonSelect}: SelectionProps) {
	const buttonClass = (key: string) => {
		return `flex flex-col w-1/2 h-full justify-around items-center cursor-pointer ${
			buttonSelected === key
				? 'bg-gray-400 text white rounded-xl'
				: 'bg-transparent hover:bg-gray-200'
		}`;
	}

	return (
		<div className="flex justify-center w-full h-full bg-[#D9D9D9] rounded-xl">
			<div className={buttonClass("shared")}
				 onClick={() => setButtonSelect('shared')}>
				<h1 className="font-sans font-extrabold text-4xl text-black">
					Shared
				</h1>
			</div>
			<div className={buttonClass("personal")}
				 onClick={() => setButtonSelect('personal')}>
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
			<div className="flex justify-start gap-3">
				{/** TODO: Populate Documents dynamically */}
				<Document width={50} height={50} />
				<Document width={50} height={200} />
			</div>
		</>
	);
}

interface CodeProps {
	code: string;
}
/** Individual code for AirBnB etc. **/
function Code({code}: CodeProps) {
	//TODO
	return (
		<div className="flex w-full h-[50px] justify-between">
			<h2 className="font-bold text-2xl">{code}</h2>
			<button className="bg-[#121212] text-white rounded-xl p-2 text-sm">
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
	//TODO Render preview, name, filesize, etc.
	return (
        <div 
            className="flex min-w-[200px] min-h-[100px] bg-gray-400 rounded-xl"
            style={{ width: `${width}px`, height: `${height}px` }}
        >
			<p>Hello world!</p>
        </div>
    );
}

/** Personal vault **/
function Personal() {
	//TODO
	return (
		<></>
	);
}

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