import React, { useState } from 'react';
import Personal from '~/components/modals/DocumentModal/PersonalView';
import Shared from '~/components/modals/DocumentModal/SharedView';

export enum ViewType {
	personal,
	shared,
}

export default function DocumentModal() {
	const [buttonSelected, setButtonSelected] = useState('shared');

	console.log('documentModal', buttonSelected);

	const renderContent = () => {
		switch (buttonSelected) {
			case 'personal':
				return <Personal />;
			case 'shared':
				return <Shared />;
		}
	};

	return (
		<div className="flex bg-[#262626] w-full h-full rounded-xl p-4">
			<div className="flex flex-col w-full h-full justify-start items-center">
				{/** Top frame with Shared vs Personal **/}
				<div className="flex justify-center w-7/8 h-1/6 items-center">
					<VaultSelection buttonSelected={buttonSelected} setButtonSelect={setButtonSelected} />
				</div>

				{/** Bottom frame with Documents & Codes pieces **/}
				<div className="flex justify-center w-full h-5/6 items-start">{renderContent()}</div>
			</div>
		</div>
	);
}

interface SelectionProps {
	buttonSelected: string;
	setButtonSelect: React.Dispatch<React.SetStateAction<string>>;
}

/** This decides which vault you are currently viewing **/
function VaultSelection({ buttonSelected, setButtonSelect }: SelectionProps) {
	return (
		<div className="flex justify-center w-full h-full bg-[#D9D9D9] rounded-xl relative overflow-hidden">
			<div
				className="absolute left-0 w-1/2 h-full bg-gray-400 rounded-xl transition-transform duration-300 ease-in-out"
				style={{
					transform: `translateX(${buttonSelected === 'personal' ? '100%' : '0'})`,
				}}
			/>
			<div className={`flex flex-col w-1/2 h-full justify-around items-center cursor-pointer relative z-10 ${buttonSelected === 'shared' ? 'text-white' : 'hover:bg-gray-200'}`} onClick={() => setButtonSelect('shared')}>
				<h1 className="font-sans font-extrabold text-4xl text-black">Shared</h1>
			</div>
			<div className={`flex flex-col w-1/2 h-full justify-around items-center cursor-pointer relative z-10 ${buttonSelected === 'personal' ? 'text-white' : 'hover:bg-gray-200'}`} onClick={() => setButtonSelect('personal')}>
				<h1 className="font-sans font-extrabold text-4xl text-black">Personal</h1>
			</div>
		</div>
	);
}
