import React from 'react';

function Documents() {
	return (
		<>
			<h1 className="font-sans font-bold text-white">Documents</h1>
			<div className="flex flex-wrap w-full h-full gap-3">
				{/** TODO: Populate Documents dynamically */}
				<Document width={150} height={50} />
				<Document width={150} height={200} />

				{/*Add new document button*/}
				<div className="flex flex-col w-[150px] h-[200px] min-h-[100px] bg-gray-600 rounded-xl hover:bg-gray-700 cursor-pointer items-center justify-center">
					<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
						<line x1="12" y1="5" x2="12" y2="19"></line>
						<line x1="5" y1="12" x2="19" y2="12"></line>
					</svg>
				</div>
			</div>
		</>
	);
}

interface DocumentProps {
	width: number;
	height: number;
}

/** Individual Document to be shown in Documents section **/
function Document({ width, height }: DocumentProps) {
	//TODO Render preview, name, filesize, etc.
	//TODO on click, should expand preview to a larger view with more options on side
	return (
		<div className="flex min-w-[150px] min-h-[100px] bg-gray-400 rounded-xl cursor-pointer" style={{ width: `${width}px`, height: `${height}px` }}>
			<p></p>
		</div>
	);
}

export default Documents;
